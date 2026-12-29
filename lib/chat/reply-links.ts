import type { ChatAction } from "./actions";

/** The home page's sections, by their ids. */
const SECTIONS = new Set([
  "top",
  "work",
  "skills",
  "experience",
  "education",
  "contact",
]);

const PATTERN = new RegExp(
  [
    // [label](href)
    String.raw`\[([^\]\n]+)\]\(([^)\s]+)\)`,
    // A bare URL, without the punctuation that ends a sentence after it.
    String.raw`(https?:\/\/[^\s<>()[\]"'，。、；：！？）」]*[^\s<>()[\]"'，。、；：！？）」.,;:!?])`,
    // An email address.
    String.raw`([\w.+-]+@[\w-]+(?:\.[\w-]+)+)`,
  ].join("|"),
  "g",
);

// While a reply streams in, a link's Markdown arrives in pieces. Hold back
// an unfinished one at the end, so "[Selected work](#wo" never flashes up.
const UNFINISHED = /\[[^\]\n]*(?:\]\([^)\s]*)?$/;

const withoutTrailingSlash = (url: string) => url.replace(/\/$/, "");

export type ReplyContent = {
  text: string;
  streaming: boolean;
  links: readonly string[];
  email?: string;
  buttons?: readonly ChatAction[];
};

type InlineLink = { label: string; href: string; key: number };

// Keep earlier Markdown replies readable. Only published destinations may
// become links, and only when a button does not already serve that purpose.
export function replyParts({
  text,
  streaming,
  links,
  email,
  buttons,
}: ReplyContent) {
  const shown = streaming ? text.replace(UNFINISHED, "") : text;
  const allowed = new Set(links.map(withoutTrailingSlash));

  function publishedUrl(href: string) {
    if (!/^https?:\/\//.test(href)) return;
    let url: string;
    try {
      // Compare the destination the browser will actually open.
      url = new URL(href).href;
    } catch {
      return;
    }
    if (allowed.has(withoutTrailingSlash(url))) return url;
  }

  function destination(href: string) {
    const section = href.match(/^(?:\/(?:en|zh))?\/?#([\w-]+)$/)?.[1];
    if (section && (SECTIONS.has(section) || allowed.has(`/#${section}`)))
      return `/#${section}`;
    const address = href.replace(/^mailto:/i, "");
    if (email && address.toLowerCase() === email.toLowerCase())
      return `mailto:${email}`;
    return publishedUrl(href);
  }

  const covered = new Set<string>();
  for (const button of buttons ?? []) {
    if (button.kind === "wechat") continue;
    covered.add(withoutTrailingSlash(button.href));
    // An address beside the form button should still be copyable text.
    if (button.kind === "email" && email) covered.add(`mailto:${email}`);
    if (button.kind === "live" && button.mobile)
      covered.add(withoutTrailingSlash(button.mobile));
  }

  const parts: (string | InlineLink)[] = [];
  let at = 0;
  for (const match of shown.matchAll(PATTERN)) {
    const [whole, label, target, url, address] = match;
    const start = match.index;
    if (start > at) parts.push(shown.slice(at, start));
    const href = destination(target ?? url ?? address);
    // Wait for finish metadata before activating links. Otherwise a link
    // could disappear under the pointer when its matching button arrives.
    if (!href) parts.push(whole);
    else if (streaming || covered.has(withoutTrailingSlash(href)))
      parts.push(label ?? whole);
    else parts.push({ label: label ?? whole, href, key: start });
    at = start + whole.length;
  }
  if (at < shown.length) parts.push(shown.slice(at));
  return parts;
}

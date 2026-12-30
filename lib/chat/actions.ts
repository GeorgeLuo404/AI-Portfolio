import type { Locale } from "next-intl";
import type { Content, Project, Resolved } from "@/content";
import type { ContactLinks } from "@/lib/contact/links";

type Section = "work" | "skills" | "experience" | "education" | "contact";
export type ChatAction =
  | { kind: Section | "project" | "gallery" | "email"; href: string }
  | {
      kind: "mailApp" | "linkedin" | "github" | "repositories" | "source";
      href: string;
    }
  | { kind: "live"; href: string; mobile?: string }
  | { kind: "wechat"; id: string };

export type ActionId =
  | Section
  | "contact-section"
  | "email"
  | "mail-app"
  | "wechat"
  | "linkedin"
  | "github"
  | "repositories"
  | "all-projects"
  | `${"project" | "gallery" | "source" | "live"}:${string}`;

type Catalog = Map<ActionId, ChatAction[]>;
export type ChatActions = ReadonlyMap<ActionId, readonly ChatAction[]>;

// Stored replies can name actions that are no longer published.
export function replyButtons(actions: ChatActions, id: string) {
  const lookup: ReadonlyMap<string, readonly ChatAction[]> = actions;
  return lookup.get(id);
}

type Site = Pick<Resolved<Content>, "projects" | "contact">;

const section = (kind: Section): ChatAction => ({ kind, href: `/#${kind}` });
const webLink = (url?: string): url is string =>
  !!url && /^https?:\/\//.test(url);

function addContact(
  groups: Catalog,
  contact: Site["contact"],
  links: ContactLinks,
  locale: Locale,
) {
  const direct: (ChatAction & { kind: "email" | "wechat" })[] = [];
  if (contact.email && contact.email !== "you@example.com") {
    const href = links.email === "#write" ? "/#write" : links.mailApp;
    direct.push({ kind: "email", href });
    groups.set("mail-app", [{ kind: "mailApp", href: links.mailApp }]);
  }
  if (contact.wechat && contact.wechat !== "your-wechat-id") {
    direct.push({ kind: "wechat", id: contact.wechat });
  }
  for (const action of direct) groups.set(action.kind, [action]);
  if (locale === "zh") direct.reverse();
  groups.set("contact", [...direct, section("contact")]);
  groups.set("contact-section", [section("contact")]);
  for (const kind of ["github", "linkedin"] as const) {
    const href = contact[kind];
    if (webLink(href)) groups.set(kind, [{ kind, href }]);
  }
}

function addProject(
  groups: Catalog,
  { id, featured, links }: Resolved<Project>,
) {
  const overview: ChatAction[] = [];
  if (featured) {
    const href = `/work/${id}`;
    overview.push({ kind: "project", href });
    groups.set(`gallery:${id}`, [{ kind: "gallery", href: `${href}#gallery` }]);
  }
  const { live, mobile, source } = links;
  // The visitor is already using the twin.
  if (id !== "ai-twin" && webLink(live)) {
    overview.push({
      kind: "live",
      href: live,
      mobile: webLink(mobile) ? mobile : undefined,
    });
  }
  if (webLink(source)) overview.push({ kind: "source", href: source });
  for (const action of overview) {
    if (action.kind === "source" || action.kind === "live")
      groups.set(`${action.kind}:${id}`, [action]);
  }
  if (overview.length) groups.set(`project:${id}`, overview);
}

// The model selects a group by ID. The page owns every label and target.
export function chatActions(
  { projects, contact }: Site,
  locale: Locale,
  links: ContactLinks,
) {
  const groups: Catalog = new Map();
  for (const kind of ["work", "skills", "experience", "education"] as const) {
    groups.set(kind, [section(kind)]);
  }
  addContact(groups, contact, links, locale);
  if (webLink(contact.github)) {
    const more: ChatAction = { kind: "repositories", href: links.repositories };
    groups.set("repositories", [more]);
    groups.set("all-projects", [section("work"), more]);
  }
  for (const project of projects) addProject(groups, project);
  return groups;
}

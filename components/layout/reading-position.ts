import { useLocale } from "next-intl";
import { useLayoutEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";

// Keep only layout state in this document. A direct visit or new tab has
// no previous page to return to. The pathname is locale-independent.
function capture(path: string, locale?: string) {
  const entries =
    document.querySelectorAll<HTMLDetailsElement>(".career-entry");
  const rail = document.querySelector<HTMLElement>(".case-rail");
  const line = Math.min(160, window.innerHeight / 3);
  const candidates = document.querySelectorAll<HTMLElement>(
    "main section[id], main article[id], .career-entry[id], .case-facts, .site-footer",
  );
  // Prefer the innermost visible item, e.g. a role inside Experience.
  const anchor = Array.from(candidates).findLast((el) => {
    const rect = el.getBoundingClientRect();
    return rect.top <= line && rect.bottom > line;
  });
  return {
    path,
    locale,
    y: window.scrollY,
    bottom:
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 1,
    anchor: anchor?.id,
    top: anchor?.getBoundingClientRect().top ?? 0,
    open: Array.from(entries)
      .filter((el) => el.open)
      .map((el) => el.id),
    slide: rail?.clientWidth
      ? Math.round(rail.scrollLeft / rail.clientWidth)
      : 0,
  };
}

type Position = ReturnType<typeof capture>;
let pending: Position | undefined;
let chatOrigin: Position | undefined;

export function changingLanguage(path: string, locale: string) {
  if (path !== "/chat") pending = capture(path, locale);
}

export function openingChat(path: string) {
  chatOrigin = capture(path);
}

export function closingChat() {
  pending = chatOrigin;
}

// Read and clear the one-shot handoff together, outside React's render scope.
function takePosition() {
  const position = pending;
  pending = undefined;
  return position;
}

function restore(position: Position) {
  // Native toggle and scroll events also update the timeline and caption.
  for (const entry of document.querySelectorAll<HTMLDetailsElement>(
    ".career-entry",
  )) {
    entry.open = position.open.includes(entry.id);
  }
  const rail = document.querySelector<HTMLElement>(".case-rail");
  if (rail) rail.scrollLeft = rail.clientWidth * position.slide;
  const anchor = position.anchor && document.getElementById(position.anchor);
  const top = position.bottom
    ? document.documentElement.scrollHeight
    : anchor
      ? window.scrollY + anchor.getBoundingClientRect().top - position.top
      : position.y;
  window.scrollTo({ top, behavior: "instant" });
}

export function useReadingPosition() {
  const path = usePathname();
  const locale = useLocale();
  const [returnTo, setReturnTo] = useState("/");
  useLayoutEffect(() => {
    const position = takePosition();
    if (path === "/chat") {
      setReturnTo(chatOrigin?.path ?? "/");
      return;
    }
    chatOrigin = undefined;
    if (
      position?.path !== path ||
      (position.locale && position.locale !== locale)
    )
      return;
    restore(position);
  }, [path, locale]);
  return returnTo;
}

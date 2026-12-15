"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { AskLink } from "./chat/ask-link";
import { PixelIcon } from "./pixel-icon";
import { SectionLinks } from "./section-links";

// Phones only: a menu button, and a sheet that drops below the header.
export function MobileMenu() {
  const t = useTranslations("header");
  const [open, setOpen] = useState(false);

  // Close once a link in the sheet takes the page to a section.
  useEffect(() => {
    const close = () => setOpen(false);
    addEventListener("hashchange", close);
    return () => removeEventListener("hashchange", close);
  }, []);
  const row =
    "flex min-h-13 items-center border-b border-rule px-[calc(var(--g)+12px)] text-[17px] font-medium";
  return (
    <>
      <button
        type="button"
        aria-label={t("menu")}
        aria-expanded={open}
        aria-controls="menu-sheet"
        onClick={() => setOpen(!open)}
        className="grid w-12 place-items-center border-l border-rule min-[861px]:hidden"
      >
        <PixelIcon name={open ? "close" : "menu"} size={16} />
      </button>
      <div
        id="menu-sheet"
        className={`absolute top-full right-[calc(-1*var(--g))] left-[calc(-1*var(--g))] flex-col border-y border-rule bg-bg min-[861px]:hidden ${open ? "flex" : "hidden"}`}
      >
        <SectionLinks className={row} onClick={() => setOpen(false)} />
        <AskLink
          prefetchOnView={open}
          onOpen={() => setOpen(false)}
          className={`${row} w-full gap-2.5 border-b-0 bg-panel text-signal-text`}
        >
          <PixelIcon name="chat" />
          {t("ask")}
        </AskLink>
      </div>
    </>
  );
}

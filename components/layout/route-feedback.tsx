"use client";

import { useLinkStatus } from "next/link";
import { useTranslations } from "next-intl";
import { createPortal } from "react-dom";

// Ink & Paper. The head leads clockwise and the forked tail trails outside
// the other fish's head. Both halves share the same 100-unit drawing.
function Koi({ outline = false }: { outline?: boolean }) {
  const paper = "var(--bg)";
  const detail = outline ? "currentColor" : paper;
  return (
    <g transform={outline ? "rotate(180 50 50)" : undefined}>
      <path d="M8 55C2 28 23 2 53 4C70 5 82 13 89 24C76 9 59 6 49 7Q13 9 8 55Z" />
      <path
        opacity=".65"
        d="M11 33Q20 9 45 9Q21 13 11 33M61 8Q86 13 92 39Q83 15 61 8"
      />
      <path
        className="route-tail"
        d="M42 71Q50 76 58 74C64 73 69 72 75 68Q74 72 67 76Q73 78 80 72C71 83 53 84 42 73Z"
      />
      <path d="M32 35Q23 36 19 44Q25 41 30 42ZM26 46Q17 52 20 61Q25 59 27 54ZM29 59Q26 65 32 69L34 65Z" />
      <path
        fill={outline ? paper : "currentColor"}
        stroke={outline ? "currentColor" : "none"}
        strokeWidth="2.85"
        strokeLinejoin="round"
        d="M54 37C54 41 50 43 45 44C37 46 34 55 39 65C41 70 45 73 51 76C35 74 24 65 24 51C24 41 31 33 39 31C45 29 54 31 54 37Z"
      />
      <circle cx="46.6" cy="36.8" r={outline ? 2.8 : 3.12} fill={detail} />
      <path d="M39 33Q36 39 42 42Q33 40 39 33" fill={detail} />
      {!outline && (
        <path d="M26 47Q31 50 28 56L26 55Q28 52 26 47" fill={paper} />
      )}
    </g>
  );
}

export function LinkFeedback() {
  const { pending } = useLinkStatus();
  return pending ? <RouteFeedback /> : null;
}

// Only mounted during a client transition. The portal keeps the indicator
// visible even when the link that started navigation is in a closed menu.
export function RouteFeedback() {
  const t = useTranslations("header");
  const mark = document.getElementById("route-mark");
  if (!mark) return null;
  return createPortal(
    <output data-route-pending="" className="route-feedback">
      <span className="sr-only">{t("loading")}</span>
      <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
        <Koi />
        <Koi outline />
      </svg>
    </output>,
    mark,
  );
}

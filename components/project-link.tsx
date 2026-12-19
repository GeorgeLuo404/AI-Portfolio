"use client";

import { type ReactNode, useState } from "react";
import { Link } from "@/i18n/navigation";
import { canWarmRoute } from "./prefetch";

// Scrolling past the work section shouldn't fetch every case study.
export function ProjectLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const [intent, setIntent] = useState(false);
  function prepare() {
    if (canWarmRoute()) setIntent(true);
  }
  return (
    <Link
      href={href}
      className={className}
      prefetch={intent ? null : false}
      onMouseEnter={prepare}
      onFocus={prepare}
      onTouchStart={prepare}
    >
      {children}
    </Link>
  );
}

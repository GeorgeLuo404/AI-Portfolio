"use client";

import { type ReactNode, useState } from "react";
import { Link } from "@/i18n/navigation";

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
  return (
    <Link
      href={href}
      className={className}
      prefetch={intent ? null : false}
      onMouseEnter={() => setIntent(true)}
      onFocus={() => setIntent(true)}
      onTouchStart={() => setIntent(true)}
    >
      {children}
    </Link>
  );
}

"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { PixelIcon } from "../pixel-icon";
import { canWarmRoute, schedulePrefetch } from "../prefetch";
import { openingChat } from "../reading-position";
import { useTwin } from "./chat-provider";

// "Ask my AI twin": a link to the chat page. While the chat is off, it goes
// to the hero's twin window, which says so.
export function AskLink({
  className,
  title,
  prefetchOnView = false,
  onOpen,
  children,
}: {
  className?: string;
  title?: string;
  prefetchOnView?: boolean;
  /** Called on the way to the chat, such as to close the phone menu. */
  onOpen?: () => void;
  children: ReactNode;
}) {
  const [intent, setIntent] = useState(false);
  const { enabled } = useTwin();
  const path = usePathname();
  useEffect(() => {
    if (enabled && prefetchOnView)
      return schedulePrefetch(() => setIntent(true));
  }, [enabled, prefetchOnView]);
  function prepare() {
    if (enabled && canWarmRoute()) setIntent(true);
  }
  return (
    <Link
      href={enabled ? "/chat" : "/#twin"}
      title={title}
      prefetch={enabled && intent ? null : false}
      onMouseEnter={prepare}
      onFocus={prepare}
      onTouchStart={prepare}
      onClick={onOpen}
      onNavigate={enabled ? () => openingChat(path) : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}

// Keep the floating shortcut clear of the hero controls and email form.
export function ChatShortcut({ label }: { label: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const overlapping = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) overlapping.add(entry.target);
        else overlapping.delete(entry.target);
      }
      setVisible(!overlapping.size);
    });
    for (const section of document.querySelectorAll("#top, .letter")) {
      observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);
  if (!visible) return null;
  return (
    <AskLink
      className="chat-shortcut btn btn-signal size-12 px-0 hover:brightness-90"
      title={label}
    >
      <PixelIcon name="chat" size={24} />
      <span className="sr-only">{label}</span>
    </AskLink>
  );
}

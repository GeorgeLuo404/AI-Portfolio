"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { PixelIcon } from "../pixel-icon";
import { useTwin } from "./chat-provider";

// "Ask my AI twin": a link to the chat page. While the chat is off, it goes
// to the hero's twin window, which says so.
export function AskLink({
  className,
  onOpen,
  children,
}: {
  className?: string;
  /** Called on the way to the chat, such as to close the phone menu. */
  onOpen?: () => void;
  children: ReactNode;
}) {
  const [intent, setIntent] = useState(false);
  const { enabled } = useTwin();
  return (
    <Link
      href={enabled ? "/chat" : "/#twin"}
      prefetch={intent ? null : false}
      onMouseEnter={() => setIntent(true)}
      onFocus={() => setIntent(true)}
      onClick={onOpen}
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
    <Link
      prefetch={false}
      href="/chat"
      className="chat-shortcut btn btn-signal size-12 px-0 hover:brightness-90"
      title={label}
    >
      <PixelIcon name="chat" size={24} />
      <span className="sr-only">{label}</span>
    </Link>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { KoiFigure } from "@/components/artwork/koi-figure";
import { PixelIcon } from "@/components/ui/pixel-icon";
import type { ChatActions } from "@/lib/chat/actions";
import { ChatComposer } from "./chat-composer";
import { ChatMessages } from "./chat-messages";
import { ResetChat } from "./reset-chat";
import { Suggestions } from "./suggestions";
import { useChatSession } from "./use-chat-session";

export function ChatView({
  actions,
  links,
  email,
}: {
  actions: ChatActions;
  /** The URLs George published, which the twin's replies may link to. */
  links: readonly string[];
  email?: string;
}) {
  const composer = useRef<HTMLFormElement>(null);
  const t = useTranslations("chat");
  const twin = useTranslations("twin");
  const { messages, durations, busy, waiting, ask, stop, retry, reset } =
    useChatSession(actions);

  function resetConversation() {
    reset();
    composer.current?.reset();
  }

  return (
    <div
      className={`chat-layout ${messages.length ? "started" : ""}`}
      data-thinking={waiting ? "" : undefined}
    >
      <div className="chat-art">
        <KoiFigure thinking={waiting} />
      </div>
      <section className="dialogue" aria-labelledby="chat-heading">
        <div className="chat-info">
          <h1 id="chat-heading">
            <PixelIcon name="chat" />
            {t("title")}
          </h1>
          <div className="flex items-center">
            <span className="is-online flex items-center gap-1.5 text-muted font-medium before:size-1.5 before:bg-signal">
              {twin("online")}
            </span>
            <ResetChat busy={busy} reset={resetConversation} />
          </div>
        </div>
        <ChatMessages
          actions={actions}
          messages={messages}
          durations={durations}
          busy={busy}
          waiting={waiting}
          retry={retry}
          links={links}
          email={email}
        />
        <div className="chat-picks">
          <Suggestions ask={ask} disabled={busy} />
        </div>
        <ChatComposer ref={composer} busy={busy} ask={ask} stop={stop} />
        <p className="chat-hint">{t("note")}</p>
      </section>
    </div>
  );
}

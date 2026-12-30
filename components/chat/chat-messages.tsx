import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { type ChatActions, replyButtons } from "@/lib/chat/actions";
import { textOf } from "@/lib/chat/session";
import type { TwinMessage } from "@/lib/chat/shared";
import { ReplyActions } from "./reply-actions";
import { ReplyText } from "./reply-text";

function Thinking() {
  const t = useTranslations("chat");
  const [seconds, setSeconds] = useState("0.0");
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(
      () => setSeconds(((performance.now() - start) / 1000).toFixed(1)),
      100,
    );
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="answer">
      <span className="sr-only">{t("thinking")}</span>
      <span className="thinking-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <small aria-hidden="true" className="elapsed">
        {t("thinkingTime", { seconds })}
      </small>
    </p>
  );
}

export function ChatMessages({
  actions,
  messages,
  durations,
  busy,
  waiting,
  retry,
  links,
  email,
}: {
  actions: ChatActions;
  messages: readonly TwinMessage[];
  durations: Record<string, string>;
  busy: boolean;
  waiting: boolean;
  retry?: () => void;
  links: readonly string[];
  email?: string;
}) {
  const t = useTranslations("chat");
  const last = messages.at(-1);
  // Follow a reply as it streams in, unless the visitor has scrolled up to
  // read: then stay put until they come back down or ask something new.
  const following = useRef(true);
  const conversation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = conversation.current;
    if (!el) return;
    const resize = new ResizeObserver(() => {
      if (following.current) el.scrollTop = el.scrollHeight;
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, []);
  useEffect(() => {
    const el = conversation.current;
    if (last?.role === "user") following.current = true;
    if (el && following.current) el.scrollTop = el.scrollHeight;
  }, [last]);

  return (
    <div
      ref={conversation}
      className="conversation"
      onScroll={({ currentTarget: el }) => {
        following.current =
          el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}
    >
      <div className="chat-start">
        <h2>{t("greeting")}</h2>
        <p>{t("welcome")}</p>
      </div>
      <div role="log" className="messages" aria-busy={busy}>
        {messages.map((message) => {
          const text = textOf(message);
          if (!text) return null;
          if (message.role === "user")
            return (
              <p key={message.id} className="visitor">
                <span className="sr-only">{t("you")} </span>
                {text}
              </p>
            );
          const streaming = busy && message === last;
          const { action, declined, guidance } = message.metadata ?? {};
          // Finish metadata arrives with the last scroll update, before
          // the transport switches from streaming back to ready.
          const buttons =
            !declined && action ? replyButtons(actions, action) : undefined;
          return (
            <div
              className="answer"
              data-declined={declined || undefined}
              key={message.id}
            >
              <span className="sr-only">{t("title")} </span>
              <ReplyText
                text={text}
                buttons={buttons}
                streaming={streaming}
                links={links}
                email={email}
              />
              {buttons && guidance && !text.endsWith(guidance) && (
                <span>
                  {/[。！？]$/u.test(text) ? "" : " "}
                  {guidance}
                </span>
              )}
              {buttons && <ReplyActions actions={buttons} />}
              {durations[message.id] && (
                <small className="elapsed">
                  {t("elapsed", { seconds: durations[message.id] })}
                </small>
              )}
            </div>
          );
        })}
        {waiting && <Thinking />}
        {retry && (
          <div className="mt-4" role="alert">
            {t("error")}{" "}
            <button
              type="button"
              onClick={retry}
              className="text-signal-text underline"
            >
              {t("retry")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

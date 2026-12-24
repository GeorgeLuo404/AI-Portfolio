"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useLocale, useTranslations } from "next-intl";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { KoiFigure } from "@/components/artwork/koi-figure";
import { PixelIcon } from "@/components/ui/pixel-icon";
import { KEEP_MESSAGES, restoreChat } from "@/lib/chat/session";
import {
  MAX_QUESTION,
  recentMessages,
  type TwinMessage,
} from "@/lib/chat/shared";
import { PENDING_KEY } from "./chat-provider";
import { ReplyText } from "./reply-text";
import { Suggestions } from "./suggestions";

// The browser keeps the conversation in this tab. Elapsed time is local
// to the current view and stops as soon as the first text is rendered.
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

const STORAGE_KEY = "twin-chat";

const textOf = (message: TwinMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

export function ChatView({
  links,
  email,
}: {
  /** The URLs George published, which the twin's replies may link to. */
  links: readonly string[];
  email?: string;
}) {
  const t = useTranslations("chat");
  const twin = useTranslations("twin");
  const locale = useLocale();
  const [transport] = useState(
    () =>
      new DefaultChatTransport<TwinMessage>({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages }) => ({
          body: { locale, messages: recentMessages(messages) },
        }),
      }),
  );
  const {
    messages,
    setMessages,
    status,
    error,
    sendMessage,
    stop,
    regenerate,
  } = useChat<TwinMessage>({ transport });
  const busy = status === "submitted" || status === "streaming";
  // Waiting for the first words of a reply, which can take a moment.
  const last = messages.at(-1);
  const waiting = busy && !(last?.role === "assistant" && textOf(last));
  const start = useRef<number | null>(null);
  const [durations, setDurations] = useState<Record<string, string>>({});
  useEffect(() => {
    if (waiting) {
      start.current ??= performance.now();
    } else if (start.current !== null) {
      const elapsed = ((performance.now() - start.current) / 1000).toFixed(1);
      start.current = null;
      if (last?.role === "assistant" && textOf(last)) {
        setDurations((previous) => ({ ...previous, [last.id]: elapsed }));
      }
    }
  }, [waiting, last]);
  const [loaded, setLoaded] = useState(false);
  /** A question asked on another page, until it's sent here. */
  const pending = useRef<string | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState("");

  function ask(question: string) {
    const text = question.trim().slice(0, MAX_QUESTION);
    if (text && !busy) sendMessage({ text });
  }

  // Pick up this tab's conversation, then any question asked on the way
  // here. Leave the example visible until the visitor focuses the field.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once, when the page opens.
  useEffect(() => {
    try {
      const timings: Record<string, string> = {};
      const saved = restoreChat(sessionStorage.getItem(STORAGE_KEY), timings);
      setDurations(timings);
      if (saved.length) setMessages(saved);
    } catch {}
    setLoaded(true);
    if (pending.current === null) {
      try {
        pending.current = sessionStorage.getItem(PENDING_KEY) ?? "";
        sessionStorage.removeItem(PENDING_KEY);
      } catch {
        pending.current = "";
      }
    }
    const text = pending.current;
    if (!text) return;
    // Send once the page has settled. In development React mounts every
    // component twice, and the chat stops whatever started before the
    // second mount, which used to drop the question.
    const timer = setTimeout(() => {
      pending.current = "";
      sendMessage({ text });
    });
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded || busy) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(
          messages.slice(-KEEP_MESSAGES).map((message) => ({
            ...message,
            elapsed: durations[message.id],
          })),
        ),
      );
    } catch {}
  }, [loaded, messages, busy, durations]);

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
  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) {
      stop();
      return;
    }
    ask(draft.trim() || twin("placeholder"));
    setDraft("");
  }

  // Enter sends and Shift+Enter starts a new line, but not mid-way through
  // an input method's composition, such as picking Chinese characters. On
  // touch screens Return starts a new line, and the Send button sends.
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  // The box grows with its text, up to a third of the screen, then scrolls.
  // biome-ignore lint/correctness/useExhaustiveDependencies: resize whenever the text changes.
  useEffect(() => {
    const box = input.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
  }, [draft]);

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
          <span className="is-online flex items-center gap-1.5 text-muted font-medium before:size-1.5 before:bg-signal">
            {twin("online")}
          </span>
        </div>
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
              return (
                <p
                  className="answer"
                  data-declined={message.metadata?.declined || undefined}
                  key={message.id}
                >
                  <span className="sr-only">{t("title")} </span>
                  <ReplyText
                    text={text}
                    streaming={busy && message === last}
                    links={links}
                    email={email}
                  />
                  {durations[message.id] && (
                    <small className="elapsed">
                      {t("elapsed", { seconds: durations[message.id] })}
                    </small>
                  )}
                </p>
              );
            })}
            {waiting && <Thinking />}
            {error && (
              <div className="mt-4" role="alert">
                {t("error")}{" "}
                <button
                  type="button"
                  onClick={() => regenerate()}
                  className="text-signal-text underline"
                >
                  {t("retry")}
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="chat-picks">
          <Suggestions ask={ask} disabled={busy} />
        </div>
        <form onSubmit={submit} className="ask-form">
          <label className="chat-field grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-terminal leading-[1.4] font-medium">
            <span aria-hidden="true" className="text-signal-text">
              &gt;
            </span>
            <textarea
              id="chat-question"
              ref={input}
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={MAX_QUESTION}
              aria-label={t("question")}
              placeholder={twin("placeholder")}
              className="peer col-start-2 row-start-1 w-full min-w-0 bg-transparent font-sans outline-none placeholder:text-transparent"
            />
            {!draft && (
              <span
                aria-hidden="true"
                className="pointer-events-none col-start-2 row-start-1 font-sans text-muted peer-focus:invisible"
              >
                {twin("placeholder")}
                <span className="ml-2 inline-block h-4 w-2 align-middle bg-signal motion-safe:animate-[blink_1.1s_steps(1)_infinite]" />
              </span>
            )}
          </label>
          <button
            type="submit"
            className="btn btn-signal px-0"
            aria-label={busy ? t("stop") : t("send")}
          >
            <PixelIcon name={busy ? "close" : "send"} size={18} />
          </button>
        </form>
        <p className="chat-hint">{t("note")}</p>
      </section>
    </div>
  );
}

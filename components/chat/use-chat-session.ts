import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { KEEP_MESSAGES, restoreChat, textOf } from "@/lib/chat/session";
import {
  MAX_QUESTION,
  requestMessages,
  type TwinMessage,
} from "@/lib/chat/shared";
import { PENDING_KEY } from "./chat-provider";

const STORAGE_KEY = "twin-chat";

export function useChatSession() {
  const locale = useLocale();
  const [transport] = useState(
    () =>
      new DefaultChatTransport<TwinMessage>({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages }) => ({
          body: { locale, messages: requestMessages(messages) },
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

  // Time only the wait for the first reply text, not the entire stream.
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

  // Restore the conversation before sending a question from the homepage.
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

  function ask(question: string) {
    const text = question.trim().slice(0, MAX_QUESTION);
    if (text && !busy) sendMessage({ text });
  }

  return {
    messages,
    durations,
    busy,
    waiting,
    ask,
    stop,
    retry: error ? () => regenerate() : undefined,
  };
}

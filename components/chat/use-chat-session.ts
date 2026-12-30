import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { ChatActions } from "@/lib/chat/actions";
import {
  caseContext,
  readContext,
  type SessionContext,
} from "@/lib/chat/context";
import { loadChat, saveChat, textOf } from "@/lib/chat/session";
import {
  MAX_QUESTION,
  requestMessages,
  type TwinMessage,
} from "@/lib/chat/shared";
import { PENDING_KEY, takeEntryPath } from "./chat-provider";

const STORAGE_KEY = "twin-chat";

export function useChatSession(actions: ChatActions) {
  const [context, setContext] = useState<SessionContext>();
  const locale = useLocale();
  const [transport] = useState(
    () =>
      new DefaultChatTransport<TwinMessage>({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages, body }) => ({
          body: {
            locale,
            messages: requestMessages(messages),
            context: body?.context,
          },
        }),
      }),
  );
  const {
    messages,
    setMessages,
    status,
    error,
    clearError,
    sendMessage,
    stop,
    regenerate,
  } = useChat<TwinMessage>({
    transport,
    onFinish({ message, isAbort, isDisconnect, isError, finishReason }) {
      if (isAbort || isDisconnect || isError || finishReason !== "stop") {
        // Keep interrupted text on screen without teaching it to the next turn.
        if (textOf(message)) {
          setMessages((current) =>
            current.map((item) =>
              item.id === message.id
                ? { ...item, metadata: { incomplete: true } }
                : item,
            ),
          );
        }
        return;
      }
      const next = readContext(message.metadata?.context, actions);
      if (next) setContext(next);
    },
  });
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

  const [canSave, setCanSave] = useState(false);
  const entry = useRef<{ path: string; question?: string } | null>(null);

  // Restore the conversation before sending a question from the homepage.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once, when the page opens.
  useEffect(() => {
    if (!entry.current) {
      entry.current = { path: takeEntryPath() };
      try {
        entry.current.question =
          sessionStorage.getItem(PENDING_KEY) ?? undefined;
        sessionStorage.removeItem(PENDING_KEY);
      } catch {}
    }
    const { path, question } = entry.current;
    let initial = caseContext(path, locale, actions);
    try {
      const saved = loadChat(sessionStorage.getItem(STORAGE_KEY));
      initial ??= readContext(saved.context, actions);
      setDurations(saved.durations);
      if (saved.messages.length) setMessages(saved.messages);
      setCanSave(saved.canSave);
    } catch {}
    setContext(initial);
    // Strict mode remounts the effect before this timer runs.
    const timer = setTimeout(() => {
      entry.current = null;
      if (question)
        sendMessage({ text: question }, { body: { context: initial } });
    });
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!canSave || busy) return;
    try {
      if (messages.length || context)
        sessionStorage.setItem(
          STORAGE_KEY,
          saveChat(messages, durations, context),
        );
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, [canSave, messages, busy, durations, context]);

  function reset() {
    if (busy) return;
    clearError();
    setMessages([]);
    setDurations({});
    setContext(undefined);
  }

  function ask(question: string) {
    const text = question.trim().slice(0, MAX_QUESTION);
    if (text && !busy) sendMessage({ text }, { body: { context } });
  }

  return {
    messages,
    durations,
    busy,
    waiting,
    ask,
    stop,
    reset,
    retry: error ? () => regenerate({ body: { context } }) : undefined,
  };
}

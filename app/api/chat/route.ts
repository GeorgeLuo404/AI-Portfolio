import { type DeepSeekChatOptions, deepSeek } from "@ai-sdk/deepseek";
import {
  createUIMessageStreamResponse,
  streamText,
  type ToolSet,
  toUIMessageStream,
} from "ai";
import { z } from "zod";
import { getContent } from "@/content";
import { routing } from "@/i18n/routing";
import { chatActions } from "@/lib/chat/actions";
import { chatEnabled, chatModel } from "@/lib/chat/config";
import { chatInstructions } from "@/lib/chat/instructions";
import { assistantHistory, stripReplyMarkers } from "@/lib/chat/markers";
import { reportDeadline } from "@/lib/chat/request";
import {
  MAX_QUESTION,
  recentMessages,
  type TwinMessage,
  type TwinMetadata,
} from "@/lib/chat/shared";
import { suggestionAction } from "@/lib/chat/suggestions";
import { getContactLinks } from "@/lib/contact/config";
import { readBody as readChatBody } from "@/lib/read-body";

// The AI twin. See docs/CHAT.md for the request and response format, which
// stays stable so another backend can replace this one.

const MODEL_DEADLINE_MS = 45_000;

const body = z.object({
  locale: z.enum(routing.locales),
  messages: z
    .array(
      z.object({
        id: z.string().max(200),
        role: z.enum(["user", "assistant"]),
        metadata: z
          .object({
            action: z.string().optional(),
            declined: z.boolean().optional(),
          })
          .optional(),
        parts: z
          .array(
            z.object({
              type: z.string(),
              text: z.string().max(4000).optional(),
            }),
          )
          .max(20),
      }),
    )
    .min(1)
    .max(200),
});

const fail = (status: number, error: string) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!chatEnabled()) return fail(503, "off");

  let parsed: z.infer<typeof body>;
  try {
    const raw = await readChatBody(request);
    if (raw === null) return fail(413, "too_large");
    parsed = body.parse(JSON.parse(raw));
  } catch {
    return fail(400, "invalid");
  }

  // Nothing a visitor sends is stored or logged.
  const recent = recentMessages(parsed.messages)
    .map((message) => ({
      role: message.role,
      metadata: message.metadata,
      text: message.parts
        .flatMap((part) =>
          part.type === "text" && part.text ? [part.text] : [],
        )
        .join("\n"),
    }))
    .filter((message) => message.text.length > 0);
  const question = recent.at(-1);
  if (question?.role !== "user" || question.text.length > MAX_QUESTION) {
    return fail(400, "invalid");
  }
  const actions = chatActions(
    getContent(parsed.locale),
    parsed.locale,
    getContactLinks(),
  );
  const messages = recent.map(({ role, text, metadata }) => ({
    role,
    content:
      role === "assistant" ? assistantHistory(text, metadata, actions) : text,
  }));
  // Pin the built-in suggestions even when the model omits its prefix.
  // A decline clears the action and only a normal finish can publish it.
  const suggested = suggestionAction(question.text, actions);
  const state: TwinMetadata = { declined: false, action: suggested };
  const deadline = AbortSignal.timeout(MODEL_DEADLINE_MS);
  const result = streamText({
    model: deepSeek(chatModel()),
    instructions: chatInstructions(parsed.locale, actions, suggested),
    messages,
    maxOutputTokens: 400,
    temperature: 0.3,
    // Thinking mode is on by default for V4 models. Short answers from a
    // short profile don't need it, and without it replies start sooner.
    providerOptions: {
      deepseek: {
        thinking: { type: "disabled" },
      } satisfies DeepSeekChatOptions,
    },
    experimental_transform: stripReplyMarkers(state, actions),
    abortSignal: AbortSignal.any([request.signal, deadline]),
    onError: ({ error }) => {
      console.error(
        "chat: the model call failed:",
        error instanceof Error ? error.name : "unknown",
      );
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream<ToolSet, TwinMessage>({
      stream: result.stream,
      sendReasoning: false,
      messageMetadata: ({ part }) => {
        if (part.type !== "finish") return;
        return part.finishReason === "stop"
          ? state
          : { declined: state.declined };
      },
      onError: () => "unavailable",
    }).pipeThrough(reportDeadline(deadline)),
  });
}

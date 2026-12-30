import { createUIMessageStreamResponse } from "ai";
import { z } from "zod";
import { getContent } from "@/content";
import { routing } from "@/i18n/routing";
import { chatActions } from "@/lib/chat/actions";
import { chatEnabled } from "@/lib/chat/config";
import { generateText } from "@/lib/chat/deepseek";
import { prepareReply } from "@/lib/chat/prepare";
import { reportDeadline } from "@/lib/chat/request";
import { respond } from "@/lib/chat/respond";
import { MAX_QUESTION, recentMessages } from "@/lib/chat/shared";
import { getContactLinks } from "@/lib/contact/config";
import { readBody as readChatBody } from "@/lib/read-body";

// The AI twin. See docs/CHAT.md for the request and response format, which
// stays stable so another backend can replace this one.

const MODEL_DEADLINE_MS = 45_000;

const body = z.object({
  locale: z.enum(routing.locales),
  context: z.unknown().optional(),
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
  const turns = parsed.messages.map((message) => ({
    role: message.role,
    metadata: message.metadata,
    text: message.parts
      .flatMap((part) => (part.type === "text" && part.text ? [part.text] : []))
      .join("\n"),
  }));
  const question = turns.at(-1);
  if (
    question?.role !== "user" ||
    !question.text.trim() ||
    question.text.length > MAX_QUESTION
  ) {
    return fail(400, "invalid");
  }
  const recent = recentMessages(turns, (turn) => !!turn.text.trim());
  const actions = chatActions(
    getContent(parsed.locale),
    parsed.locale,
    getContactLinks(),
  );
  const deadline = AbortSignal.timeout(MODEL_DEADLINE_MS);
  const stream = respond({
    ...prepareReply(parsed.locale, recent, actions, parsed.context),
    generateText,
    actions,
    abortSignal: AbortSignal.any([request.signal, deadline]),
  });
  return createUIMessageStreamResponse({
    stream: stream.pipeThrough(reportDeadline(deadline)),
  });
}

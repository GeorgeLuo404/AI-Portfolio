import { z } from "zod/mini";
import type { TwinMessage } from "./shared";

export const KEEP_MESSAGES = 40;

export const textOf = (message: TwinMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

// These are the parts emitted by the text-only twin, including the SDK's
// step boundaries. Strip provider metadata before restoring a saved tab.
const savedMessages = z.array(
  z.object({
    id: z.string(),
    role: z.enum(["assistant", "user"]),
    parts: z.array(
      z.discriminatedUnion("type", [
        z.object({ type: z.literal("text"), text: z.string() }),
        z.object({ type: z.literal("step-start") }),
      ]),
    ),
    elapsed: z.optional(z.string().check(z.regex(/^\d{1,6}\.\d$/))),
    metadata: z.optional(
      z.object({
        declined: z.optional(z.boolean()),
        action: z.optional(z.string()),
      }),
    ),
  }),
);

// Keep timing in the tab only. Strip it from messages before handing them
// to the SDK so the chat request format stays unchanged.
export function restoreChat(
  raw: string | null,
  durations?: Record<string, string>,
): TwinMessage[] {
  if (!raw) return [];
  try {
    const result = savedMessages.safeParse(JSON.parse(raw));
    if (!result.success) return [];
    return result.data.slice(-KEEP_MESSAGES).map(({ elapsed, ...message }) => {
      if (durations && elapsed && message.role === "assistant")
        durations[message.id] = elapsed;
      return message;
    });
  } catch {
    return [];
  }
}

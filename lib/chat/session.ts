import { z } from "zod/mini";
import type { SessionContext } from "./context";
import type { TwinMessage } from "./shared";

const VERSION = 1;
const KEEP_MESSAGES = 40;

export const textOf = (message: TwinMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

// Store only supported fields. An unfamiliar part (e.g. future evidence)
// must not invalidate the text or the rest of a conversation.
const part = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string() }),
  z.object({ type: z.literal("step-start") }),
]);
const metadata = z.object({
  incomplete: z.optional(z.boolean()),
  declined: z.optional(z.boolean()),
  action: z.optional(z.string()),
  guidance: z.optional(z.string()),
});
const savedMessage = z.object({
  id: z.string(),
  role: z.enum(["assistant", "user"]),
  parts: z.array(z.unknown()),
  elapsed: z.optional(z.string().check(z.regex(/^\d{1,6}\.\d$/))),
  metadata: z.optional(z.unknown()),
});

function transcript(entries: readonly unknown[]) {
  const recent = entries.slice(-KEEP_MESSAGES);
  const messages: TwinMessage[] = [];
  const durations: Record<string, string> = {};
  for (const entry of recent) {
    const saved = savedMessage.safeParse(entry);
    if (!saved.success) continue;
    const { id, role, elapsed } = saved.data;
    const parts = saved.data.parts.flatMap((item) => {
      const parsed = part.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    });
    if (!parts.some((p) => p.type === "text" && p.text)) continue;
    const message: TwinMessage = { id, role, parts };
    if (role === "assistant") {
      if (!messages.length && entries.length > KEEP_MESSAGES) continue;
      if (elapsed) durations[id] = elapsed;
      const meta = metadata.safeParse(saved.data.metadata);
      if (meta.success) message.metadata = meta.data;
    }
    messages.push(message);
  }
  return { messages, durations };
}

export function saveChat(
  messages: readonly TwinMessage[],
  durations: Record<string, string>,
  context?: SessionContext,
) {
  const saved = transcript(messages);
  return JSON.stringify({
    version: VERSION,
    context,
    messages: saved.messages.map((message) => ({
      ...message,
      elapsed: message.role === "assistant" ? durations[message.id] : undefined,
    })),
  });
}

export function loadChat(raw: string | null): {
  messages: TwinMessage[];
  durations: Record<string, string>;
  canSave: boolean;
  context?: unknown;
} {
  const empty = { messages: [], durations: {}, canSave: true };
  if (!raw) return empty;
  try {
    const saved = JSON.parse(raw);
    // Older tabs wrote a bare array. Leave newer versions untouched.
    if (Array.isArray(saved)) return { ...transcript(saved), canSave: true };
    if (saved?.version > VERSION) return { ...empty, canSave: false };
    if (saved?.version === VERSION && Array.isArray(saved.messages))
      return {
        ...transcript(saved.messages),
        canSave: true,
        ...(saved.context && { context: saved.context }),
      };
  } catch {
    // The browser may have an incomplete or malformed entry.
  }
  return empty;
}

import { z } from "zod/mini";
import type { TwinMessage } from "./shared";

export const KEEP_MESSAGES = 40;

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
    metadata: z.optional(z.object({ declined: z.optional(z.boolean()) })),
  }),
);

export function restoreChat(raw: string | null): TwinMessage[] {
  if (!raw) return [];
  try {
    const result = savedMessages.safeParse(JSON.parse(raw));
    return result.success ? result.data.slice(-KEEP_MESSAGES) : [];
  } catch {
    return [];
  }
}

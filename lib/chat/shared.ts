import type { UIMessage } from "ai";

// What the chat's client and server agree on. The request and response
// format of /api/chat is documented in docs/CHAT.md, so another backend can
// replace this one.

/** Only the finish event can add a validated action group to a reply. */
export type TwinMetadata = { declined?: boolean; action?: string };

export type TwinMessage = UIMessage<TwinMetadata>;

/** The longest question a visitor can send, in characters. */
export const MAX_QUESTION = 500;

/** How many recent messages go to the model, the new question included. */
const MAX_HISTORY = 12;

export function recentMessages<T>(messages: readonly T[]): T[] {
  return messages.slice(-MAX_HISTORY);
}

// Keep the model's previous choices, but leave timing and UI state in the tab.
export function requestMessages(messages: TwinMessage[]) {
  return recentMessages(messages).map(({ id, role, parts, metadata }) => ({
    id,
    role,
    parts,
    metadata: role === "assistant" ? metadata : undefined,
  }));
}

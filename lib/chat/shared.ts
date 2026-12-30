import type { UIMessage } from "ai";
import type { SessionContext } from "./context";

// What the chat's client and server agree on. The request and response
// format of /api/chat is documented in docs/CHAT.md, so another backend can
// replace this one.

/** Only the finish event can add a validated action group to a reply. */
export type TwinMetadata = {
  declined?: boolean;
  action?: string;
  guidance?: string;
  context?: SessionContext;
  /** A partial reply stays visible but cannot become conversation history. */
  incomplete?: boolean;
};

export type TwinMessage = UIMessage<TwinMetadata>;

/** The longest question a visitor can send, in characters. */
export const MAX_QUESTION = 500;

/** How many recent messages go to the model, the new question included. */
const MAX_HISTORY = 12;

// Keep adjacent exchanges and the pending question. A failed question
// or orphaned reply must not be paired with a different turn.
export function recentMessages<T extends { role: string }>(
  messages: readonly T[],
  usable: (message: T) => boolean = () => true,
): T[] {
  const recent: T[] = [];
  for (
    let i = Math.max(0, messages.length - MAX_HISTORY);
    i < messages.length;
    i++
  ) {
    const user = messages[i];
    if (user.role !== "user" || !usable(user)) continue;
    const reply = messages[i + 1];
    if (!reply) recent.push(user);
    else if (reply.role === "assistant" && usable(reply))
      recent.push(user, reply);
  }
  return recent;
}

// Only send text and prior decisions. UI guidance and timing stay in the tab.
export function requestMessages(messages: TwinMessage[]) {
  return recentMessages(
    messages,
    (message) =>
      !message.metadata?.incomplete &&
      message.parts.some((part) => part.type === "text" && !!part.text.trim()),
  ).map(({ id, role, parts, metadata }) => ({
    id,
    role,
    parts: parts.flatMap((part) =>
      part.type === "text" ? [{ type: "text", text: part.text }] : [],
    ),
    metadata:
      role === "assistant" && metadata
        ? { declined: metadata.declined, action: metadata.action }
        : undefined,
  }));
}

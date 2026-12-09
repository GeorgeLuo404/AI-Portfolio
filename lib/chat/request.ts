import type { UIMessageChunk } from "ai";

export const MAX_BODY_BYTES = 64_000;

/** A null result means the request exceeded the byte budget. */
export async function readChatBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

/** Report a server deadline through the chat's existing retry UI. */
export function reportDeadline(deadline: AbortSignal) {
  return new TransformStream<UIMessageChunk, UIMessageChunk>({
    transform(chunk, controller) {
      if (chunk.type === "abort" && deadline.aborted) {
        controller.enqueue({ type: "error", errorText: "unavailable" });
      } else {
        controller.enqueue(chunk);
      }
    },
  });
}

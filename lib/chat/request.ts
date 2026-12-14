import type { UIMessageChunk } from "ai";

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

import { type DeepSeekChatOptions, deepSeek } from "@ai-sdk/deepseek";
import { streamText } from "ai";
import { chatModel } from "./config";
import type { GenerateText } from "./prepare";

// Only a normal finish completes the iterator. A partial answer can be
// displayed while streaming but must never publish a decision.
export const generateText: GenerateText = async function* (
  prompt,
  abortSignal,
) {
  const result = streamText({
    model: deepSeek(chatModel()),
    ...prompt,
    abortSignal,
    maxOutputTokens: 400,
    temperature: 0.3,
    providerOptions: {
      deepseek: {
        thinking: { type: "disabled" },
      } satisfies DeepSeekChatOptions,
    },
    onError: ({ error }) => {
      // Provider exceptions can contain the prompt. Log only the class.
      console.error(
        "chat: the model call failed:",
        error instanceof Error ? error.name : "unknown",
      );
    },
  });
  yield* result.textStream;
  if ((await result.finishReason) !== "stop")
    throw new Error("Incomplete reply");
};

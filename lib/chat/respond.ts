import { createUIMessageStream } from "ai";
import { presentReply } from "./action-guidance";
import type { ChatActions } from "./actions";
import { nextContext } from "./context";
import { readMarkedReply } from "./markers";
import { resolveReply } from "./policy";
import type { GenerateText, prepareReply } from "./prepare";
import type { TwinMessage } from "./shared";

type Options = ReturnType<typeof prepareReply> & {
  actions: ChatActions;
  abortSignal: AbortSignal;
  generateText: GenerateText;
};

export function respond({
  prompt,
  actions,
  suggested,
  signals,
  copy,
  context,
  language,
  abortSignal,
  generateText,
}: Options) {
  return createUIMessageStream<TwinMessage>({
    onError: () => "unavailable",
    async execute({ writer }) {
      const id = "reply";
      writer.write({ type: "start" });
      writer.write({ type: "text-start", id });
      let answer = "";
      const proposal = await readMarkedReply(
        generateText(prompt, abortSignal),
        (delta) => {
          answer += delta;
          writer.write({ type: "text-delta", id, delta });
        },
        actions,
        !!suggested,
      );
      abortSignal.throwIfAborted();
      if (!answer.trim()) throw new Error("Empty reply");

      const decision = resolveReply(
        answer,
        proposal,
        actions,
        suggested,
        signals,
      );
      writer.write({ type: "text-end", id });
      writer.write({
        type: "finish",
        finishReason: "stop",
        messageMetadata: {
          ...presentReply(decision, actions, copy),
          context: nextContext(
            context,
            language,
            decision.kind === "answer" ? decision.focus : undefined,
          ),
        },
      });
    },
  });
}

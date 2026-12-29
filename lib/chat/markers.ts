import type { TextStreamPart, ToolSet } from "ai";
import type { TwinMetadata } from "./shared";

type Part = TextStreamPart<ToolSet>;
type TextDelta = Extract<Part, { type: "text-delta" }>;

export const DECLINE_MARKER = "[declined]";
const ACTION = "[action:";

// Restore the format the model originally produced, only in its own history.
// Old tabs can lack metadata, and previously available actions can disappear.
export function assistantHistory(
  text: string,
  metadata: TwinMetadata | undefined,
  allowed: ReadonlyMap<string, unknown>,
) {
  if (metadata?.declined) return `${DECLINE_MARKER} ${text}`;
  const id = metadata?.action;
  return id && allowed.has(id) ? `${ACTION}${id}] ${text}` : text;
}

// A plain answer sometimes ends with "See the button below" even though
// the model supplied no action. Keep the answer, never infer a destination
// from prose. Only consider a separate closing sentence, in either language.
const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
const invitation =
  /\bbelow\b[.!?\s]*$|\b(?:click|use|tap)\b.*\bbutton\b|下方|下面的|点击.*按钮/iu;

function plainReply() {
  let pending = "";
  return {
    push(chunk: string) {
      const text = pending + chunk;
      // Keep a possible sentence boundary across chunks (e.g. "Next." + "js").
      const end = text.search(/[.!?](?=\s|$)|[。！？]/u);
      pending = end < 0 ? "" : text.slice(end);
      return end < 0 ? text : text.slice(0, end);
    },
    finish() {
      const text = pending;
      pending = "";
      const last = sentences.segment(text).containing(text.length - 1);
      if (!last || !last.index || /https?:\/\/|\]\(/i.test(last.segment))
        return text;
      return invitation.test(last.segment)
        ? text.slice(0, last.index).trimEnd()
        : text;
    },
  };
}

// Stream action replies immediately. For unmarked replies, stream the
// opening sentence and check the remaining text before sending the ending.
export function stripReplyMarkers(
  state: TwinMetadata,
  allowed: ReadonlyMap<string, unknown>,
) {
  return () => {
    let held = "";
    const plain = plainReply();
    let last: TextDelta | undefined;
    let atStart = true;
    let trim = true;

    function flush(controller: TransformStreamDefaultController<Part>) {
      const rest = held.startsWith(ACTION) ? "" : held;
      const text = plain.finish() + rest;
      if (last && text) controller.enqueue({ ...last, text });
      held = "";
    }

    return new TransformStream<Part, Part>({
      transform(part, controller) {
        if (part.type !== "text-delta") {
          flush(controller);
          controller.enqueue(part);
          return;
        }
        last = part;
        let text = held + part.text;
        held = "";
        let out = "";
        while (text) {
          if (trim) text = text.trimStart();
          if (!text) break;
          if (text.startsWith(DECLINE_MARKER)) {
            if (atStart) {
              state.declined = true;
              delete state.action;
            }
            text = text.slice(DECLINE_MARKER.length);
            trim = true;
          } else if (text.startsWith(ACTION)) {
            const end = text.indexOf("]");
            if (end < 0) {
              held = text;
              break;
            }
            const id = text.slice(ACTION.length, end);
            if (
              atStart &&
              !state.declined &&
              !state.action &&
              allowed.has(id)
            ) {
              state.action = id;
            }
            text = text.slice(end + 1);
            trim = true;
          } else if (
            DECLINE_MARKER.startsWith(text) ||
            ACTION.startsWith(text)
          ) {
            held = text;
            break;
          } else {
            atStart = false;
            trim = false;
            const next = text.indexOf("[", 1);
            if (next < 0) {
              out += text;
              break;
            }
            out += text.slice(0, next);
            text = text.slice(next);
          }
        }
        if (!state.action) out = plain.push(out);
        if (out) controller.enqueue({ ...part, text: out });
      },
      flush,
    });
  };
}

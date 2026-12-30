import type { Proposal } from "./policy";

export const DECLINE_MARKER = "[declined]";
const ACTION = "[action:";

// Restore the format the model originally produced, only in its own history.
// Old tabs can lack metadata, and previously available actions can disappear.
export function assistantHistory(
  text: string,
  metadata: Proposal | undefined,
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

// Decode text independently of provider events. Only a leading marker is a
// proposal. A later marker is stripped without changing the earlier decision.
export async function readMarkedReply(
  chunks: AsyncIterable<string>,
  write: (text: string) => void,
  allowed: ReadonlyMap<string, unknown>,
  hasSuggestion = false,
): Promise<Proposal> {
  const proposal: Proposal = {};
  const plain = plainReply();
  let held = "";
  let atStart = true;
  let trim = true;

  for await (const chunk of chunks) {
    let text = held + chunk;
    held = "";
    let out = "";
    while (text) {
      if (trim) text = text.trimStart();
      if (!text) break;
      if (text.startsWith(DECLINE_MARKER)) {
        if (atStart) {
          proposal.declined = true;
          delete proposal.action;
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
          !proposal.declined &&
          !proposal.action &&
          allowed.has(id)
        )
          proposal.action = id;
        text = text.slice(end + 1);
        trim = true;
      } else if (DECLINE_MARKER.startsWith(text) || ACTION.startsWith(text)) {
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
    if (proposal.declined || (!proposal.action && !hasSuggestion))
      out = plain.push(out);
    if (out) write(out);
  }
  const tail = plain.finish() + (held.startsWith(ACTION) ? "" : held);
  if (tail) write(tail);
  return proposal;
}

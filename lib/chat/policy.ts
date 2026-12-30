import type { ActionId, ChatActions } from "./actions";
import type { Intent } from "./intent";

// A model can propose a destination. Only the application publishes it.
export type Proposal = { declined?: boolean; action?: string };
export type ReplyDecision =
  | { kind: "decline" }
  | { kind: "answer"; action?: ActionId };

export function suggestedAction(intent: Intent, actions: ChatActions) {
  let id: ActionId;
  switch (intent.kind) {
    case "contextual":
      return;
    case "destination":
      id = intent.id;
      break;
    case "hiring":
      id = "contact";
      break;
    case "form":
      id = "email";
      break;
    case "attachment":
      id = "mail-app";
      break;
  }
  return actions.has(id) ? id : undefined;
}

function published(id: string, actions: ChatActions): id is ActionId {
  const lookup: ReadonlyMap<string, unknown> = actions;
  return lookup.has(id);
}

// A standalone URL is the requested copyable result. A URL in prose
// should not cancel an unrelated action (e.g. email about a project).
export function resolveReply(
  answer: string,
  proposal: Proposal,
  actions: ChatActions,
  suggested?: ActionId,
): ReplyDecision {
  if (proposal.declined) return { kind: "decline" };
  const action = suggested ?? proposal.action;
  if (
    !action ||
    !published(action, actions) ||
    /^https?:\/\/\S+$/i.test(answer.trim())
  )
    return { kind: "answer" };
  return { kind: "answer", action };
}

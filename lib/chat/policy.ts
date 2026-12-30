import type { ActionId, ChatActions } from "./actions";
import type { Focus } from "./context";
import type { Intent, QuestionSignals } from "./intent";

// A model can propose a destination. Only the application publishes it.
export type Proposal = { declined?: boolean; action?: string };
export type ReplyDecision =
  | { kind: "decline" }
  | { kind: "answer"; focus: Focus; action?: ActionId };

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

// Only exact published project URLs identify a project. An arbitrary link,
// a URL in prose or a shared destination must never invent a reference.
function linkedProject(url: string, actions: ChatActions): Focus | undefined {
  const canonical = url.replace(/\/$/, "");
  let match: Focus | undefined;
  for (const [id, buttons] of actions) {
    if (!id.startsWith("project:")) continue;
    for (const button of buttons) {
      if (button.kind !== "source" && button.kind !== "live") continue;
      const mobile = button.kind === "live" ? button.mobile : undefined;
      if (
        button.href.replace(/\/$/, "") !== canonical &&
        mobile?.replace(/\/$/, "") !== canonical
      )
        continue;
      if (match) return;
      match = {
        topic: "project",
        projectId: id.slice("project:".length),
        intent: button.kind,
      };
    }
  }
  return match;
}

function subject(
  destination: ActionId | undefined,
  signals?: QuestionSignals,
): Focus {
  switch (destination) {
    case "work":
    case "all-projects":
    case "repositories":
      return { topic: "work" };
    case "skills":
    case "education":
    case "experience":
      return { topic: destination };
    case "mail-app":
    case "contact":
    case "contact-section":
    case "email":
    case "wechat":
    case "linkedin":
    case "github":
      if (signals?.hiring) return { topic: "hiring", intent: signals.hiring };
      return { topic: "contact", intent: signals?.contactIntent ?? "channels" };
    case undefined: {
      if (signals?.hiring) return { topic: "hiring", intent: signals.hiring };
      const projects = signals?.projects ?? [];
      if (projects.length > 1) return { topic: "work" };
      if (!projects.length) return { topic: "general" };
      return {
        topic: "project",
        projectId: projects[0],
        intent: signals?.projectIntent ?? "overview",
      };
    }
    default: {
      const projectId = destination.slice(destination.indexOf(":") + 1);
      if (destination.startsWith("gallery:"))
        return { topic: "project", projectId, intent: "gallery" };
      if (destination.startsWith("source:"))
        return { topic: "project", projectId, intent: "source" };
      if (destination.startsWith("live:"))
        return { topic: "project", projectId, intent: "live" };
      return {
        topic: "project",
        projectId,
        intent: signals?.projectIntent ?? "overview",
      };
    }
  }
}

// Resolve meaning before presentation. An answer may identify a project
// even when the visitor requested a copyable result without any buttons.
export function resolveReply(
  answer: string,
  proposal: Proposal,
  actions: ChatActions,
  suggested?: ActionId,
  signals?: QuestionSignals,
): ReplyDecision {
  if (proposal.declined) return { kind: "decline" };
  const candidate = suggested ?? proposal.action;
  const destination =
    candidate && published(candidate, actions) ? candidate : undefined;
  const text = answer.trim();
  if (/^https?:\/\/\S+$/i.test(text))
    return {
      kind: "answer",
      focus: linkedProject(text, actions) ?? { topic: "general" },
    };
  const focus = subject(destination, signals);
  return destination
    ? { kind: "answer", focus, action: destination }
    : { kind: "answer", focus };
}

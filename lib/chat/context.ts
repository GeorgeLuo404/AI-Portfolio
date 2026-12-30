import type { Locale } from "next-intl";
import { z } from "zod/mini";
import type { ChatActions } from "./actions";

// Keep the optional intent compatible with snapshots written before Phase 2.
const intents = {
  availability: "hiring",
  interview: "hiring",
  channels: "contact",
  form: "contact",
  attachment: "contact",
  overview: "project",
  contribution: "project",
  stack: "project",
  gallery: "project",
  source: "project",
  live: "project",
} as const;

type ConversationIntent = keyof typeof intents;
type IntentFor<T> = {
  [I in ConversationIntent]: (typeof intents)[I] extends T ? I : never;
}[ConversationIntent];

export type Focus =
  | { topic: "project"; projectId: string; intent: IntentFor<"project"> }
  | { topic: "contact"; intent: IntentFor<"contact"> }
  | { topic: "hiring"; intent: IntentFor<"hiring"> }
  | { topic: "work" | "skills" | "experience" | "education" | "general" };

function knownIntent(value: string): value is ConversationIntent {
  return Object.hasOwn(intents, value);
}

const context = z.object({
  language: z.enum(["en", "zh"]),
  topic: z.enum([
    "project",
    "work",
    "skills",
    "experience",
    "education",
    "contact",
    "hiring",
    "general",
  ]),
  intent: z.optional(z.string()),
  // A previous project can still be referenced explicitly after a topic change.
  projectId: z.optional(z.string()),
});

export type SessionContext = Omit<z.infer<typeof context>, "intent"> & {
  intent?: ConversationIntent;
};

// Both tab storage and API requests are untrusted. Only a published project
// can supply a reference, and no arbitrary page text enters the prompt.
export function readContext(
  value: unknown,
  actions: ChatActions,
): SessionContext | undefined {
  const parsed = context.safeParse(value);
  if (!parsed.success) return;
  const { language, topic, projectId, intent } = parsed.data;
  const result: SessionContext = { language, topic };
  if (intent && knownIntent(intent) && intents[intent] === topic)
    result.intent = intent;
  if (topic !== "work" && projectId && actions.has(`project:${projectId}`))
    result.projectId = projectId;
  if (topic === "project" && !result.projectId) return;
  return result;
}

export function caseContext(
  path: string,
  language: Locale,
  actions: ChatActions,
): SessionContext | undefined {
  const projectId = /^\/work\/([^/]+)\/?$/.exec(path)?.[1];
  if (
    projectId &&
    actions
      .get(`project:${projectId}`)
      ?.some((button) => button.kind === "project")
  )
    return { language, topic: "project", projectId };
}

// Only completed decisions advance the topic. No inference from answer prose.
export function nextContext(
  previous: SessionContext | undefined,
  language: Locale,
  focus?: Focus,
): SessionContext | undefined {
  if (!focus) return previous;
  // A comparison clears the single reference. Other topics keep it available
  // for an explicit "that earlier project" even after history rolls over.
  if (
    focus.topic === "project" ||
    focus.topic === "work" ||
    !previous?.projectId
  )
    return { language, ...focus };
  return { language, ...focus, projectId: previous.projectId };
}

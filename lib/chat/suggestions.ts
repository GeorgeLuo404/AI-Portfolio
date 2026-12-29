import en from "@/messages/en.json";
import zh from "@/messages/zh.json";

// The same question can come from either page, the hero or the chat composer.
const destinations = new Map<string, string>();
for (const { twin } of [en, zh]) {
  destinations.set(twin.questions.projects, "work");
  destinations.set(twin.questions.stack, "skills");
  destinations.set(twin.questions.start, "email");
}

export function suggestionAction(
  question: string,
  allowed: ReadonlyMap<string, unknown>,
) {
  const id = destinations.get(question.trim());
  return id && allowed.has(id) ? id : undefined;
}

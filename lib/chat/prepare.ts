import type { Locale } from "next-intl";
import { content } from "@/content";
import en from "@/messages/en.json";
import zh from "@/messages/zh.json";
import type { ChatActions } from "./actions";
import { readContext } from "./context";
import { chatInstructions } from "./instructions";
import { createIntentResolver, questionSignals } from "./intent";
import { replyLanguage } from "./language";
import { assistantHistory } from "./markers";
import { suggestedAction } from "./policy";
import type { TwinMetadata } from "./shared";
import { contextualQuestion } from "./site-guidance";
import { createVocabulary } from "./vocabulary";

const vocabulary = createVocabulary(content);
const intentFor = createIntentResolver(content.profile, en, zh);
const guidance = { en: en.chat.guidance, zh: zh.chat.guidance };

export type ChatPrompt = {
  instructions: string;
  messages: { role: "user" | "assistant"; content: string }[];
};
export type GenerateText = (
  prompt: ChatPrompt,
  signal: AbortSignal,
) => AsyncIterable<string>;

type Turn = {
  role: "user" | "assistant";
  text: string;
  metadata?: TwinMetadata;
};

export function prepareReply(
  locale: Locale,
  recent: readonly Turn[],
  actions: ChatActions,
  rawContext?: unknown,
) {
  const context = readContext(rawContext, actions);
  const language = replyLanguage(
    context ? recent.slice(-1) : recent,
    context?.language ?? locale,
    vocabulary.neutralTerms,
  );
  const question = recent.at(-1)?.text ?? "";
  const intent = intentFor(question);
  const suggested = suggestedAction(intent, actions);
  const projects = vocabulary
    .namedProjects(question)
    .filter((id) => actions.has(`project:${id}`));
  const signals = questionSignals(question, intent, projects);
  const messages = recent.slice(0, -1).map(({ role, text, metadata }) => ({
    role,
    content:
      role === "assistant" ? assistantHistory(text, metadata, actions) : text,
  }));
  messages.push({
    role: "user",
    content: contextualQuestion(question, context, language, suggested),
  });
  const prompt: ChatPrompt = {
    messages,
    instructions: chatInstructions(language, actions, suggested),
  };
  return {
    prompt,
    suggested,
    signals,
    context,
    language,
    copy: guidance[language],
  };
}

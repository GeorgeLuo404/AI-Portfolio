import type { Locale } from "next-intl";
import { profile } from "@/content/profile";
import en from "@/messages/en.json";
import zh from "@/messages/zh.json";
import { replyLanguage } from "./action-guidance";
import type { ChatActions } from "./actions";
import { chatInstructions } from "./instructions";
import { createIntentResolver } from "./intent";
import { assistantHistory } from "./markers";
import { suggestedAction } from "./policy";
import type { TwinMetadata } from "./shared";

const intentFor = createIntentResolver(profile, en, zh);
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
) {
  const intent = intentFor(recent.at(-1)?.text ?? "");
  const suggested = suggestedAction(intent, actions);
  const messages = recent.map(({ role, text, metadata }) => ({
    role,
    content:
      role === "assistant" ? assistantHistory(text, metadata, actions) : text,
  }));
  const prompt: ChatPrompt = {
    messages,
    instructions: chatInstructions(locale, actions, suggested),
  };
  return {
    prompt,
    suggested,
    copy: guidance[replyLanguage(recent, locale)],
  };
}

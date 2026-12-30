import type { Locale } from "next-intl";
import type en from "@/messages/en.json";
import type { ActionId, ChatActions } from "./actions";
import type { ReplyDecision } from "./policy";
import type { TwinMetadata } from "./shared";

type Copy = typeof en.chat.guidance;

// A Chinese project name inside an English question shouldn't switch the
// invitation. For a bare brand or number, use the last clear user language.
export function replyLanguage(
  turns: readonly { role: string; text: string }[],
  fallback: Locale,
): Locale {
  for (let i = turns.length - 1; i >= 0; i--) {
    const { role, text } = turns[i];
    if (role !== "user") continue;
    const han = text.match(/\p{Script=Han}/gu)?.length ?? 0;
    const words = text.match(/[a-z]+/gi)?.length ?? 0;
    if (han) return words >= 3 && words * 2 > han ? "en" : "zh";
    if (words && !/^(github|linkedin|wechat)\W*$/i.test(text.trim()))
      return "en";
  }
  return fallback;
}

// Choose the invitation from the same catalog as the rendered buttons.
// The first available project destination might be the source repository.
export function actionGuidance(actions: ChatActions, id: ActionId, t: Copy) {
  const buttons = actions.get(id);
  const first = buttons?.[0];
  if (!first) return;
  if (id === "contact" && buttons.length > 1) return t.contactOptions;
  if (id === "all-projects") return t.allProjects;
  if (first.kind === "email" && first.href.startsWith("mailto:"))
    return t.mailApp;
  return t[first.kind];
}

// Translate the domain decision to the existing UI stream contract only at finish.
export function presentReply(
  decision: ReplyDecision,
  actions: ChatActions,
  copy: Copy,
): TwinMetadata {
  if (decision.kind === "decline") return { declined: true };
  const { action } = decision;
  if (!action) return { declined: false };
  return {
    declined: false,
    action,
    guidance: actionGuidance(actions, action, copy),
  };
}

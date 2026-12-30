import type en from "@/messages/en.json";
import type { ActionId } from "./actions";

export type Intent =
  | { kind: "destination"; id: ActionId }
  | { kind: "hiring" }
  | { kind: "form" }
  | { kind: "attachment" }
  | { kind: "contextual" };

const aliases = new Map<string, ActionId>([
  ["email", "email"],
  ["发邮件", "email"],
  ["加微信", "wechat"],
  ["微信二维码", "wechat"],
  ["how can i contact you", "contact"],
]);

function normalize(question: string) {
  return question
    .trim()
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\be-mail\b/g, "email")
    .replace(/[?!.。]+$/, "")
    .trimEnd();
}

type Labels = Pick<typeof en, "twin" | "chat" | "contact">;
type Identity = { name: string; chineseName: string };

const attachment = /\b(?:attach|attachments?|upload)\b|附件|上传文件/;

// Keep this narrow. Mixed channels, negation and follow-ups need context.
function formIntent(text: string): Intent | undefined {
  if (
    !/\b(?:contact|email|write|website) form\b|(?:联系|留言|邮件|网站|站内)表单/.test(
      text,
    )
  )
    return;
  if (
    /wechat|微信|linkedin|领英|邮件应用|mail app|without|不想|无需|不用|[,，;；?]/.test(
      text,
    )
  )
    return;
  if (attachment.test(text)) return { kind: "attachment" };
  if (/\bfields?\b|\bfill (?:in|out)\b|填|字段/.test(text))
    return { kind: "form" };
}

// Use the same localized questions for first- and third-person requests.
export function createIntentResolver(
  profile: Identity,
  ...languages: Labels[]
) {
  const destinations = new Map(aliases);
  const starts = new Set<string>();
  const names = [profile.name, profile.name.split(" ")[0], profile.chineseName];
  for (const { twin, chat, contact } of languages) {
    const { questions, suggest } = twin;
    for (const key of ["email", "linkedin", "github", "contact"] as const)
      destinations.set(normalize(chat.actions[key]), key);
    destinations.set(normalize(contact.wechat), "wechat");
    destinations.set(normalize(questions.projects), "work");
    destinations.set(normalize(questions.stack), "skills");
    destinations.set(normalize(questions.contact), "contact");
    destinations.set(normalize(suggest.contact), "contact");
    starts.add(normalize(suggest.start));
    starts.add(normalize(questions.start));
    for (const name of names)
      starts.add(normalize(questions.start.replace(/\byou\b|你/i, name)));
  }
  return (question: string): Intent => {
    const text = normalize(question);
    const id = destinations.get(text);
    if (id) return { kind: "destination", id };
    if (starts.has(text)) return { kind: "hiring" };

    return formIntent(text) ?? { kind: "contextual" };
  };
}

// These hints describe the subject of a turn. They never force a button:
// a visitor might want to arrange an interview specifically over WeChat.
export function questionSignals(
  question: string,
  intent: Intent,
  projects: readonly string[],
) {
  const text = normalize(question);
  const interview = /\binterviews?\b|面试/.test(text);
  const availability =
    intent.kind === "hiring" ||
    /\b(?:start date|when (?:can|could) you (?:start|join)|how soon (?:can|could) you (?:start|join))\b|到岗|入职时间|多久能入职/.test(
      text,
    );
  const contribution =
    /\b(?:your (?:part|role|contribution)|what did you (?:build|do|contribute)|on your own)\b|负责|独立完成|贡献/.test(
      text,
    );
  const stack = /\b(?:stack|technologies|built with)\b|技术栈|什么技术/.test(
    text,
  );
  return {
    projects,
    hiring: interview ? "interview" : availability ? "availability" : undefined,
    projectIntent: contribution ? "contribution" : stack ? "stack" : undefined,
    contactIntent: attachment.test(text)
      ? "attachment"
      : intent.kind === "form"
        ? "form"
        : "channels",
  } as const;
}

export type QuestionSignals = ReturnType<typeof questionSignals>;

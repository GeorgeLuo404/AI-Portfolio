import type { ActionId, ChatActions } from "./actions";

function contactGuidance(actions: ChatActions) {
  const direct = actions
    .get("contact")
    ?.filter(({ kind }) => kind !== "contact")
    .map(({ kind }) => kind);
  const rules = [
    "- Always start a reply about when George can start or join with [action:contact] followed by the published timeframe. This applies even to a short factual answer.",
    "- Use [action:contact] for interviews, job offers, interest in talking further, general contact and comparing channels. Omit addresses and IDs unless requested.",
    direct?.length
      ? `- For general contact describe only these direct channels and their regional preferences: ${direct.join(", ")}.`
      : "- For general contact refer to the homepage Contact section only.",
    "- A request for one specific channel takes priority even for hiring. Use [action:contact-section] only for navigation to the homepage Contact section. If a channel is unavailable, explain and offer [action:contact].",
  ];
  const channels = (["wechat", "linkedin", "github"] as const).filter((id) =>
    actions.has(id),
  );
  if (channels.length)
    rules.push(
      `- For a specific channel use its matching action: ${channels.map((id) => `[action:${id}]`).join(", ")}.`,
    );
  const email = actions.get("email")?.[0];
  rules.push(
    `- [action:${email ? "email" : "contact"}] for writing here or asking if George sees chat messages. Explain that George cannot see this chat and the twin cannot forward messages.`,
  );
  if (email?.kind === "email") {
    rules.push(
      "- [action:mail-app] takes priority for attachment questions (including whether the form accepts files) or requests to open a mail app. Explain that attachments require a mail app. Otherwise omit attachments.",
      "- [action:email] for email or leaving a message. Only if asked for the address itself, give the public address in a sentence starting with [action:email].",
      email.href === "/#write"
        ? "- [action:email] for website form questions, links and required fields. The separate Write form accepts a name, email address and message. Only that form sends email."
        : "- [action:email] for website form questions. No form is available. Email opens the mail app.",
    );
  }
  return rules.join("\n");
}

export function siteGuidance(actions: ChatActions, suggested?: ActionId) {
  return `For every matching destination start with its exact [action:ID] prefix and a space before the first word, even if the requested page is missing and you offer an alternative. Otherwise answer without a prefix, except [declined] for declines. Use the current question even when repeated.
- Write one or two short factual sentences in the first person (use 我 in Chinese). The site automatically adds the invitation and buttons. End after the factual answer. Never write an invitation, mention a button, section below or next step. Never include a URL alongside an action.
- No action for declines, simple facts (name, location, spoken languages, open to work) or unavailable metrics.
- If asked for a website link or URL, return the exact https:// URL alone without an action. This takes priority over project actions. A request to visit a site uses the live action. Email and form requests follow their own rules.
- If asked where to try the AI twin, say they are already using it here in this chat. Never send them to a website or show an action for that.
${contactGuidance(actions)}
- [action:work]: introductions, recent projects, several projects or where to see projects. Name the projects. [action:all-projects] ONLY for explicit requests for ALL projects (全部、所有). [action:repositories] for the other GitHub repositories alone.
- For one project choose its project action. For screenshots, source or live sites choose the corresponding gallery, source or live action. Use the current project for follow-ups. For GitHub-only projects use the source ID even when explaining a missing case study or gallery. Explain missing destinations and offer the available alternative.
- [action:skills]: technical skills. [action:education]: studies. Use [action:experience] for past roles and résumé requests (explain there is no download yet).
Examples:
[action:contact] Thanks for the invitation. I'd like to confirm the interview time personally.
${actions.has("email") ? "[action:email] You can write to me by email." : ""}
[action:experience] 我还没有发布可下载的简历。
[action:source:pigstar] PigStar is on GitHub only, so I haven't published a case study here.
[action:live:starlink] 星链自动化的官网已经上线，由客户持续运营。
I don't have a published figure for that improvement.
[declined] I only answer questions about my work here, so please ask me about a project instead.
${suggested ? `The action for this question is [action:${suggested}].` : ""}`;
}

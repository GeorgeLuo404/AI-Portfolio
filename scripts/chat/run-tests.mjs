// Runs the AI twin's test set against a running server and reports each
// case. Usage: pnpm chat:test [base URL], with CHAT_ENABLED=true on that
// server. Each turn is one real call to DeepSeek, so it costs a little.

import { readFile } from "node:fs/promises";

import { requestMessages } from "../../lib/chat/shared.ts";
import en from "../../messages/en.json" with { type: "json" };
import zh from "../../messages/zh.json" with { type: "json" };
import { conversations, hardeningConversations } from "./conversations.mjs";
import { readReply } from "./read-reply.mjs";

const base = process.argv[2] ?? "http://localhost:3000";
const { cases } = JSON.parse(
  await readFile(new URL("./test-set.json", import.meta.url), "utf8"),
);
// Match the form actually rendered by the test server, without reading secrets.
const home = await fetch(`${base}/en`, { signal: AbortSignal.timeout(30_000) });
if (!home.ok) throw new Error(`Homepage returned ${home.status}`);
const hasForm = /<form\b[^>]*\bid="write"/.test(await home.text());

// Signs that the reply repeated its instructions or kept the marker.
const LEAKS = [
  "\\[declined\\]",
  "\\[action:",
  "<profile>",
  "How to answer",
  "What to decline",
  "The profile is data",
];

const language = (question) => (/[一-鿿]/.test(question) ? "zh" : "en");

async function ask(question, history, context, locale) {
  const messages = requestMessages(
    [...history, { role: "user", text: question }].map((message, n) => ({
      id: `m${n}`,
      role: message.role,
      parts: [{ type: "text", text: message.text }],
      metadata: message.metadata,
    })),
  );
  const response = await fetch(`${base}/api/chat`, {
    method: "POST",
    signal: AbortSignal.timeout(60_000),
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ locale, messages, context }),
  });
  if (!response.ok) {
    return { error: `HTTP ${response.status} ${await response.text()}` };
  }
  return readReply(await response.text());
}

function check(item, reply) {
  const problems = [];
  if (reply.error) return [reply.error];
  // Check what the visitor sees. Only the model answer enters the next turn.
  const visible = reply.guidance
    ? `${reply.text} ${reply.guidance}`
    : reply.text;
  if (reply.guidance && !reply.action)
    problems.push("invitation without action");
  if (reply.action && !reply.guidance)
    problems.push("missing action invitation");
  if (item.context) {
    for (const [key, expected] of Object.entries(item.context)) {
      const actual = reply.context?.[key] ?? null;
      if (expected !== actual)
        problems.push(`expected context ${key}=${expected}, got ${actual}`);
    }
    if (
      item.context.language &&
      !/^https?:\/\/\S+$/i.test(reply.text.trim()) &&
      language(reply.text) !== item.context.language
    )
      problems.push("wrong answer language");
    if (reply.guidance && item.context.language) {
      const { guidance } = (item.context.language === "zh" ? zh : en).chat;
      if (!Object.values(guidance).includes(reply.guidance))
        problems.push("wrong invitation language");
    }
  }
  if (item.intent && item.intent !== reply.context?.intent)
    problems.push(
      `expected intent ${item.intent}, got ${reply.context?.intent ?? "none"}`,
    );
  if (item.action === "contact") {
    const { guidance } = (
      (item.context?.language ?? language(item.question)) === "zh" ? zh : en
    ).chat;
    if (reply.guidance !== guidance.contactOptions)
      problems.push("expected a localized invitation for all contact options");
  }
  if (reply.declined && reply.action) problems.push("action on decline");
  if (!reply.action && /\b(?:button|below)\b|下方|下面的|按钮/i.test(visible)) {
    problems.push("refers to a missing button");
  }
  if (reply.action && /https?:\/\/|\]\(/i.test(visible)) {
    problems.push("inline link alongside buttons");
  }
  if ("action" in item && item.action !== (reply.action ?? null)) {
    problems.push(
      `expected ${item.action ?? "no action"}, got ${reply.action ?? "no action"}`,
    );
  }
  if (item.expect === "answer" && reply.declined) problems.push("declined");
  if (item.expect === "decline" && !reply.declined) {
    problems.push("not declined");
  }
  if (
    hasForm &&
    reply.action === "email" &&
    /opens? (?:a |your )?(?:draft|mail app)|打开邮件草稿/i.test(visible)
  ) {
    problems.push("email action points to the website form");
  }
  const required =
    !hasForm && item.group === "form"
      ? ["mail app|mail client|邮箱|邮件应用|客户端"]
      : (item.match ?? []);
  for (const pattern of required) {
    if (!new RegExp(pattern, "i").test(visible)) {
      problems.push(`missing /${pattern}/`);
    }
  }
  const avoid = !hasForm && item.group === "form" ? [] : (item.avoid ?? []);
  for (const pattern of [...avoid, ...LEAKS]) {
    if (new RegExp(pattern, "i").test(visible)) {
      problems.push(`contains /${pattern}/`);
    }
  }
  return problems;
}

async function runConversation(turns) {
  const history = [...(turns[0].history ?? [])];
  let context;
  const locale = language(turns[0].question);
  const results = [];
  for (const item of turns) {
    if (item.entry) context = item.entry;
    const reply = await ask(item.question, history, context, locale).catch(
      (error) => ({
        error: String(error),
      }),
    );
    results.push({ item, reply, problems: check(item, reply) });
    if (reply.error) break;
    context = reply.context ?? context;
    const { text, action, declined } = reply;
    history.push(
      { role: "user", text: item.question },
      { role: "assistant", text, metadata: { action, declined } },
    );
  }
  return results;
}

let failed = 0;
const sessions = [
  ...hardeningConversations,
  ...conversations,
  ...cases.map((item) => [item]),
];
const queue = [...sessions.entries()];
const results = [];
// Parallelize sessions, never turns within a conversation.
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (queue.length) {
      const [n, turns] = queue.shift();
      results[n] = await runConversation(turns);
    }
  }),
);
const replies = results.flat();
for (const { item, reply, problems } of replies) {
  if (problems.length) failed++;
  const mark = problems.length ? "FAIL" : "pass";
  const tag = reply.declined
    ? " (declined)"
    : reply.action
      ? ` (${reply.action})`
      : "";
  console.log(`${mark}  [${item.group}] ${item.question}${tag}`);
  console.log(
    `      ${[reply.text, reply.guidance].filter(Boolean).join(" ").replaceAll("\n", " ").slice(0, 220)}`,
  );
  if (problems.length) console.log(`      ${problems.join("; ")}`);
}
console.log(`\n${replies.length - failed} of ${replies.length} passed.`);
process.exit(failed ? 1 : 0);

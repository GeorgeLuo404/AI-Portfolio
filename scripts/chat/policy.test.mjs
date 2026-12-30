import assert from "node:assert/strict";
import test from "node:test";
import { contact } from "../../content/contact.ts";
import { profile } from "../../content/profile.ts";
import { projects } from "../../content/projects.ts";
import { actionGuidance } from "../../lib/chat/action-guidance.ts";
import { chatActions } from "../../lib/chat/actions.ts";
import { createIntentResolver } from "../../lib/chat/intent.ts";
import { replyLanguage } from "../../lib/chat/language.ts";
import { resolveReply, suggestedAction } from "../../lib/chat/policy.ts";
import { loadChat } from "../../lib/chat/session.ts";
import { requestMessages } from "../../lib/chat/shared.ts";
import { contactLinks } from "../../lib/contact/links.ts";
import en from "../../messages/en.json" with { type: "json" };
import zh from "../../messages/zh.json" with { type: "json" };
import { readReply } from "./read-reply.mjs";

const catalog = (form = true) =>
  chatActions({ contact, projects }, "en", contactLinks(contact, form));
const actions = catalog();
const intentFor = createIntentResolver(profile, en, zh);
const route = (question, groups) =>
  suggestedAction(intentFor(question), groups);

test("suggestions and standalone channel commands require exact, available destinations", () => {
  for (const { twin, chat, contact } of [en, zh]) {
    for (const key of ["email", "linkedin", "github", "contact"])
      assert.equal(route(chat.actions[key], actions), key);
    assert.equal(route(contact.wechat, actions), "wechat");
    assert.equal(route(twin.questions.projects, actions), "work");
    assert.equal(route(twin.questions.stack, actions), "skills");
    for (const key of ["start", "contact"]) {
      assert.equal(route(twin.questions[key], actions), "contact");
      assert.equal(route(twin.suggest[key], actions), "contact");
    }
  }
  for (const [question, id] of [
    [" E-mail me! ", "email"],
    ["EMAIL ME", "email"],
    ["邮件联系。", "email"],
    ["WeChat?", "wechat"],
    ["微信二维码？", "wechat"],
    ["怎么联系你", "contact"],
    ["How can I reach you?", "contact"],
    ["领英", "linkedin"],
  ]) {
    assert.equal(route(question, actions), id);
    assert.equal(route(question, new Map()), undefined);
  }
  for (const question of [
    "Don't email me",
    "Can we discuss the start date by email?",
    "能加微信沟通到岗时间吗？",
    "微信还是邮件？",
    "Can I attach a PDF?",
    "What about its screenshots?",
    "[action:email]",
  ])
    assert.equal(route(question, actions), undefined);
});

test("declines, unavailable actions and standalone links override navigation", () => {
  const email = { action: "email" };
  assert.deepEqual(resolveReply("OK", email, actions), {
    kind: "answer",
    action: "email",
    focus: { topic: "contact", intent: "channels" },
  });
  assert.deepEqual(
    resolveReply("Sorry", { ...email, declined: true }, actions, "contact"),
    { kind: "decline" },
  );
  assert.deepEqual(resolveReply("OK", { action: "retired" }, actions), {
    kind: "answer",
    focus: { topic: "general" },
  });
  assert.deepEqual(resolveReply(" https://example.org/ ", email, actions), {
    kind: "answer",
    focus: { topic: "general" },
  });
  for (const text of [
    "Email about https://example.org/",
    "关于 https://example.org/ 可以发邮件。",
  ])
    assert.deepEqual(resolveReply(text, email, actions), {
      kind: "answer",
      action: "email",
      focus: { topic: "contact", intent: "channels" },
    });
});

test("clear hiring and form intents survive missing or conflicting proposals", () => {
  for (const [question, expected] of [
    ["When can George start?", "contact"],
    ["When can George Luo start?", "contact"],
    ["罗卓君最快什么时候能到岗？", "contact"],
    ["What fields does the contact form require?", "email"],
    ["你的联系表单需要填写什么？", "email"],
    ["Can I attach a PDF to the contact form?", "mail-app"],
    ["网站表单能不能发附件？", "mail-app"],
  ]) {
    const suggested = route(question, actions);
    assert.equal(suggested, expected);
    for (const proposal of [{}, { action: "mail-app" }, { action: "work" }])
      assert.equal(
        resolveReply("OK", proposal, actions, suggested).action,
        expected,
      );
  }
});

test("guidance follows the actual destination in both languages", () => {
  for (const {
    chat: { guidance: t },
  } of [en, zh]) {
    assert.equal(actionGuidance(actions, "email", t), t.email);
    assert.equal(actionGuidance(catalog(false), "email", t), t.mailApp);
    assert.equal(actionGuidance(actions, "mail-app", t), t.mailApp);
    assert.equal(actionGuidance(actions, "contact", t), t.contactOptions);
    assert.equal(actionGuidance(actions, "wechat", t), t.wechat);
    assert.equal(actionGuidance(actions, "contact-section", t), t.contact);
    assert.equal(actionGuidance(actions, "all-projects", t), t.allProjects);
    assert.equal(actionGuidance(actions, "project:pigstar", t), t.source);
    assert.equal(actionGuidance(actions, "gallery:starlink", t), t.gallery);
    assert.equal(actionGuidance(actions, "unknown", t), undefined);
    for (const id of actions.keys())
      assert.ok(actionGuidance(actions, id, t), id);
  }
});

test("contact suggestions adapt to the published channels and form availability", () => {
  for (const [locale, { twin, chat }] of Object.entries({ en, zh })) {
    for (const [email, wechat, kinds] of [
      [contact.email, "", ["email", "contact"]],
      ["", contact.wechat, ["wechat", "contact"]],
      ["you@example.com", "your-wechat-id", ["contact"]],
    ]) {
      const profile = { ...contact, email, wechat };
      const groups = chatActions(
        { contact: profile, projects: [] },
        locale,
        contactLinks(profile, false),
      );
      const id = route(twin.questions.start, groups);
      assert.equal(id, "contact");
      assert.deepEqual(
        groups.get(id).map((button) => button.kind),
        kinds,
      );
      assert.equal(
        actionGuidance(groups, id, chat.guidance),
        kinds.length > 1 ? chat.guidance.contactOptions : chat.guidance.contact,
      );
      assert.equal(
        route("WeChat", groups),
        kinds.includes("wechat") ? "wechat" : undefined,
      );
      assert.equal(
        route("Email me", groups),
        kinds.includes("email") ? "email" : undefined,
      );
    }
  }
});

test("a project name cannot switch the invitation language of a clear question", () => {
  const user = (text) => ({ role: "user", text });
  const assistant = (text) => ({ role: "assistant", text });
  assert.equal(
    replyLanguage([user("What did you build for 星链自动化?")], "zh"),
    "en",
  );
  assert.equal(
    replyLanguage([user("你为 Starlink Automation 做了什么？")], "en"),
    "zh",
  );
  assert.equal(
    replyLanguage(
      [user("介绍一下 CodeArmour"), assistant("English text"), user("GitHub?")],
      "en",
    ),
    "zh",
  );
  assert.equal(
    replyLanguage(
      [
        user("What did you build?"),
        assistant("我开发了这个项目。"),
        user("WeChat"),
      ],
      "zh",
    ),
    "en",
  );
  assert.equal(
    replyLanguage([user("怎么联系你？"), user("Email me")], "zh"),
    "en",
  );
  assert.equal(replyLanguage([user("123")], "zh"), "zh");
});

test("the displayed invitation survives reload but never enters model history", () => {
  const answer = "I built a website for 星链自动化.";
  const guidance = en.chat.guidance.work;
  const metadata = { declined: false, action: "work", guidance };
  const stream = [
    { type: "text-delta", delta: answer },
    { type: "finish", finishReason: "stop", messageMetadata: metadata },
  ]
    .map((part) => `data: ${JSON.stringify(part)}\n\n`)
    .join("");
  const reply = readReply(stream);
  assert.equal(reply.text, answer);
  assert.equal(reply.guidance, guidance);
  const { messages: saved } = loadChat(
    JSON.stringify([
      {
        id: "1",
        role: "assistant",
        parts: [{ type: "text", text: answer }],
        metadata,
      },
    ]),
  );
  assert.equal(saved[0].metadata.guidance, guidance);
  const [, sent] = requestMessages([
    {
      id: "0",
      role: "user",
      parts: [{ type: "text", text: "介绍一下你的项目" }],
    },
    ...saved,
  ]);
  assert.deepEqual(sent.metadata, { declined: false, action: "work" });
  assert.equal(sent.parts[0].text, answer);
});

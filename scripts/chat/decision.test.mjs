import assert from "node:assert/strict";
import test from "node:test";
import { contact } from "../../content/contact.ts";
import { profile } from "../../content/profile.ts";
import { projects } from "../../content/projects.ts";
import { skills, toolbox } from "../../content/skills.ts";
import { chatActions } from "../../lib/chat/actions.ts";
import { nextContext, readContext } from "../../lib/chat/context.ts";
import {
  createIntentResolver,
  questionSignals,
} from "../../lib/chat/intent.ts";
import { replyLanguage } from "../../lib/chat/language.ts";
import { resolveReply, suggestedAction } from "../../lib/chat/policy.ts";
import { loadChat, saveChat } from "../../lib/chat/session.ts";
import { createVocabulary } from "../../lib/chat/vocabulary.ts";
import { contactLinks } from "../../lib/contact/links.ts";
import en from "../../messages/en.json" with { type: "json" };
import zh from "../../messages/zh.json" with { type: "json" };

const { neutralTerms, namedProjects } = createVocabulary({
  projects,
  skills,
  toolbox,
});
const intentFor = createIntentResolver(profile, en, zh);
const user = (text) => ({ role: "user", text });
const source = projects.find((p) => p.id === "codearmour").links.source;

for (const language of ["en", "zh"]) {
  const chinese = language === "zh";
  const actions = chatActions(
    { projects, contact },
    language,
    contactLinks(contact, true),
  );
  const previous = { language, topic: "project", projectId: "starlink" };
  function decide(question, answer, action) {
    const intent = intentFor(question);
    return resolveReply(
      answer,
      { action },
      actions,
      suggestedAction(intent, actions),
      questionSignals(question, intent, namedProjects(question)),
    );
  }

  test(`${language} a copyable project URL changes memory without publishing a button`, () => {
    for (const action of [undefined, "source:starlink", "source:codearmour"]) {
      const decision = decide(
        chinese ? "源码链接？" : "Source URL?",
        `${source}/`,
        action,
      );
      assert.equal(decision.action, undefined);
      const context = nextContext(previous, language, decision.focus);
      assert.deepEqual(context, {
        language,
        topic: "project",
        intent: "source",
        projectId: "codearmour",
      });
      assert.deepEqual(
        readContext(loadChat(saveChat([], {}, context)).context, actions),
        context,
      );
    }
  });

  test(`${language} unrelated links or prose cannot identify another project`, () => {
    for (const link of [
      `${source}/issues`,
      `${source}?x=1`,
      "https://unknown.example/",
    ]) {
      const decision = decide("?", link, "source:codearmour");
      assert.equal(decision.action, undefined);
      assert.equal(decision.focus.topic, "general");
    }
    const mail = decide(
      chinese ? "邮件联系" : "Email me",
      `Email about ${source}`,
      "source:codearmour",
    );
    assert.equal(mail.action, "email");
    assert.equal(mail.focus.topic, "contact");
  });

  test(`${language} an explicit named project can survive a plain answer, comparisons clear it`, () => {
    const one = decide(
      chinese
        ? "CodeArmour 有性能数据吗？"
        : "Any performance numbers for CodeArmour?",
      "—",
    );
    assert.equal(one.focus.projectId, "codearmour");
    assert.equal(one.action, undefined);
    const both = decide(
      chinese ? "星链自动化和 CodeArmour" : "Starlink vs CodeArmour",
      "—",
    );
    assert.deepEqual(nextContext(previous, language, both.focus), {
      language,
      topic: "work",
    });
  });

  test(`${language} one contact button group can serve three different purposes`, () => {
    for (const [question, expected] of [
      [chinese ? "什么时候能到岗？" : "When can you start?", "availability"],
      [
        chinese ? "能安排面试吗？" : "Can we schedule an interview?",
        "interview",
      ],
      [chinese ? "怎么联系你？" : "How can I reach you?", "channels"],
    ]) {
      const decision = decide(question, "OK", "contact");
      assert.equal(decision.action, "contact");
      assert.equal(decision.focus.intent, expected);
      assert.equal(
        decision.focus.topic,
        expected === "channels" ? "contact" : "hiring",
      );
    }
    const interview = decide(
      chinese
        ? "能用微信安排面试吗？"
        : "Can we arrange the interview on WeChat?",
      "OK",
      "wechat",
    );
    assert.equal(interview.action, "wechat");
    assert.equal(interview.focus.intent, "interview");
  });

  test(`${language} opening a mail app does not imply a file attachment`, () => {
    const direct = decide(
      chinese ? "打开邮件应用" : "Open my mail app",
      "OK",
      "mail-app",
    );
    const file = decide(
      chinese ? "能发附件吗？" : "Can I attach a PDF?",
      "OK",
      "mail-app",
    );
    assert.equal(direct.action, file.action);
    assert.equal(direct.focus.intent, "channels");
    assert.equal(file.focus.intent, "attachment");
  });

  test(`${language} invalid intent values cannot alter a compatible saved topic`, () => {
    for (const intent of ["__proto__", "availability", "injected", undefined]) {
      assert.deepEqual(readContext({ ...previous, intent }, actions), previous);
    }
    assert.deepEqual(
      readContext({ ...previous, topic: "work", intent: "gallery" }, actions),
      { language, topic: "work" },
    );
  });

  test(`${language} project and stack labels alone preserve the previous language`, () => {
    for (const text of [
      "CodeArmour?",
      "Starlink Automation",
      "React + Next.js",
      "GitHub",
      "TypeScript",
      "Prisma",
    ]) {
      assert.equal(
        replyLanguage([user(text)], language, neutralTerms),
        language,
        text,
      );
    }
  });

  test(`${language} explicit reply instructions outrank language and earlier history`, () => {
    const question = chinese
      ? "Please answer in Chinese. Where are you based?"
      : "请用英文回答，你住在哪个城市？";
    const other = chinese ? "en" : "zh";
    assert.equal(
      replyLanguage([user(question)], other, neutralTerms),
      language,
    );
    assert.equal(
      replyLanguage([user(question), user("CodeArmour?")], other, neutralTerms),
      language,
    );
    const natural = chinese
      ? "Next.js + React 怎么用的？"
      : "What did you build for 星链自动化?";
    assert.equal(replyLanguage([user(natural)], other, neutralTerms), language);
  });
}

test("localized project aliases come from content and respect name boundaries", () => {
  assert.deepEqual(
    namedProjects("星链自动化 / Starlink Automation / STARLINK"),
    ["starlink"],
  );
  assert.deepEqual(namedProjects("NonStarlink or CodeArmoured"), []);
  assert.deepEqual(namedProjects("ＣｏｄｅＡｒｍｏｕｒ？"), ["codearmour"]);
  const custom = createVocabulary({
    projects: [
      { id: "new", title: { en: "C++ Kit", zh: "新工具" }, stack: [] },
    ],
    skills: [],
    toolbox: [],
  });
  assert.deepEqual(custom.namedProjects("C++ Kit 和新工具"), ["new"]);
});

test("questions about spoken languages do not request a language switch", () => {
  assert.equal(
    replyLanguage([user("Can you speak Chinese?")], "zh", neutralTerms),
    "en",
  );
  assert.equal(
    replyLanguage([user("你会说英语吗？")], "en", neutralTerms),
    "zh",
  );
});

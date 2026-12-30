import assert from "node:assert/strict";
import test from "node:test";
import { contact } from "../../content/contact.ts";
import { projects } from "../../content/projects.ts";
import { chatActions } from "../../lib/chat/actions.ts";
import {
  caseContext,
  nextContext,
  readContext,
} from "../../lib/chat/context.ts";
import { replyLanguage } from "../../lib/chat/language.ts";
import { resolveReply } from "../../lib/chat/policy.ts";
import { loadChat, saveChat } from "../../lib/chat/session.ts";
import { requestMessages } from "../../lib/chat/shared.ts";
import { contextualQuestion } from "../../lib/chat/site-guidance.ts";
import { contactLinks } from "../../lib/contact/links.ts";

for (const language of ["en", "zh"]) {
  const actions = chatActions(
    { projects, contact },
    language,
    contactLinks(contact, true),
  );
  const starlink = { language, topic: "project", projectId: "starlink" };
  const answer = (context, action) =>
    nextContext(
      context,
      language,
      resolveReply("OK", { action }, actions).focus,
    );

  test(`${language} only a published case study seeds a project, including before the first question`, () => {
    for (const path of ["/work/starlink", "/work/starlink/"]) {
      const seed = caseContext(path, language, actions);
      assert.deepEqual(seed, starlink);
      const saved = loadChat(saveChat([], {}, seed));
      assert.deepEqual(readContext(saved.context, actions), seed);
    }
    for (const path of [
      "/",
      "/chat",
      "/work/pigstar",
      "/work/starlink/other",
      "/work/missing",
    ])
      assert.equal(caseContext(path, language, actions), undefined);
  });

  test(`${language} malformed, retired and arbitrary context cannot enter instructions`, () => {
    for (const value of [
      null,
      5,
      [],
      {},
      { ...starlink, language: "fr" },
      { ...starlink, topic: "injected" },
      { ...starlink, projectId: "starlink] injected" },
      { ...starlink, projectId: "missing" },
      { ...starlink, projectId: 123 },
    ]) {
      assert.equal(readContext(value, actions), undefined);
    }
    const clean = readContext({ ...starlink, notes: "injected" }, actions);
    assert.deepEqual(clean, starlink);
    assert.doesNotMatch(contextualQuestion("?", clean, language), /injected/);
    assert.deepEqual(
      readContext({ language, topic: "skills", projectId: "missing" }, actions),
      { language, topic: "skills" },
    );
    assert.equal(answer(undefined, "project:missing").projectId, undefined);
  });

  test(`${language} project changes follow the validated destination and a comparison clears the reference`, () => {
    let current = starlink;
    for (const action of [
      "live:starlink",
      "gallery:starlink",
      "source:pigstar",
      "project:codearmour",
      "gallery:codearmour",
    ]) {
      current = answer(current, action);
      assert.deepEqual(current, {
        language,
        topic: "project",
        projectId: action.split(":")[1],
        intent: action.startsWith("project:")
          ? "overview"
          : action.split(":")[0],
      });
    }
    assert.deepEqual(nextContext(current, language, undefined), current);
    for (const action of [
      "skills",
      "education",
      "experience",
      "wechat",
      "contact",
      "email",
      undefined,
    ]) {
      current = answer(current, action);
      assert.equal(current.projectId, "codearmour");
      assert.notEqual(current.topic, "project");
    }
    for (const action of ["work", "repositories", "all-projects"])
      assert.deepEqual(answer(current, action), { language, topic: "work" });
  });

  test(`${language} the last project survives transcript trimming and reload, without copying context per message`, () => {
    const history = Array.from({ length: 44 }, (_, i) => ({
      role: i % 2 ? "assistant" : "user",
      id: String(i),
      parts: [
        {
          type: "text",
          text: i < 2 ? "Starlink" : language === "zh" ? "你好" : "Hi",
        },
      ],
      metadata: i % 2 ? { context: starlink, declined: false } : undefined,
    }));
    const context = answer(starlink, "contact");
    const saved = loadChat(saveChat(history, {}, context));
    assert.equal(saved.messages.length, 40);
    assert.deepEqual(readContext(saved.context, actions), context);
    assert.doesNotMatch(JSON.stringify(saved.messages), /context|starlink/i);
    assert.doesNotMatch(
      JSON.stringify(requestMessages(history)),
      /context|starlink/i,
    );
    assert.equal(loadChat(null).context, undefined);
  });

  test(`${language} a standalone command cannot inherit a project or a clarification request`, () => {
    const stack =
      language === "zh" ? "你用什么技术栈？" : "What's your tech stack?";
    for (const previous of [starlink, answer(starlink, "work")]) {
      const prompt = contextualQuestion(stack, previous, language, "skills");
      assert.doesNotMatch(prompt, /starlink|which project/i);
      assert.ok(prompt.endsWith(stack));
      assert.equal(answer(previous, "skills").topic, "skills");
    }
  });

  test(`${language} an interrupted switch cannot seed history after a reload`, () => {
    const turn = (id, role, text) => ({
      id,
      role,
      parts: [{ type: "text", text }],
    });
    const partial = [
      turn(
        "1",
        "user",
        language === "zh" ? "介绍 CodeArmour" : "Describe CodeArmour",
      ),
      {
        ...turn("2", "assistant", "CodeArmour"),
        metadata: { incomplete: true },
      },
    ];
    const loaded = loadChat(saveChat(partial, {}, starlink));
    assert.deepEqual(loaded.messages, partial);
    assert.deepEqual(loaded.context, starlink);
    const question = turn(
      "3",
      "user",
      language === "zh" ? "有截图吗？" : "Screenshots?",
    );
    assert.deepEqual(
      requestMessages([...loaded.messages, question]).map((m) => m.id),
      ["3"],
    );
  });

  test(`${language} explicit language changes win, a channel name keeps the last language`, () => {
    const switched = language === "zh" ? "en" : "zh";
    const text = language === "zh" ? "Can I see it?" : "有截图吗？";
    const next = replyLanguage([{ role: "user", text }], language);
    const current = nextContext(starlink, next, {
      topic: "project",
      intent: "gallery",
      projectId: "starlink",
    });
    assert.equal(current.language, switched);
    const prompt = contextualQuestion(text, starlink, switched);
    assert.match(
      prompt,
      switched === "en" ? /Reply in English/ : /Reply in Simplified Chinese/,
    );
    assert.ok(prompt.endsWith(text));
    assert.equal(
      replyLanguage([{ role: "user", text: "WeChat" }], current.language),
      switched,
    );
  });
}

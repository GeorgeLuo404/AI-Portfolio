import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { contact } from "../../content/contact.ts";
import { projects } from "../../content/projects.ts";
import { chatActions } from "../../lib/chat/actions.ts";
import { contactLinks } from "../../lib/contact/links.ts";
import en from "../../messages/en.json" with { type: "json" };
import zh from "../../messages/zh.json" with { type: "json" };

// Resolve the transport's local TypeScript imports for Node's test runner.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (
      context.parentURL?.endsWith("/lib/chat/respond.ts") &&
      specifier.startsWith("./")
    )
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
});
const { respond } = await import("../../lib/chat/respond.ts");
hooks.deregister();

const actions = chatActions(
  { contact, projects },
  "en",
  contactLinks(contact, true),
);
const options = {
  actions,
  language: "en",
  copy: en.chat.guidance,
  abortSignal: new AbortController().signal,
  prompt: {
    instructions: "Test",
    messages: [{ role: "user", content: "When can you start?" }],
  },
  suggested: "contact",
  signals: { hiring: "availability", projects: [] },
};

test("the stream emits text before completion and publishes one decision at finish", async () => {
  for (const [copy, text] of [
    [en.chat.guidance, "Within a week."],
    [zh.chat.guidance, "一周内可以到岗。"],
  ]) {
    const language = copy === zh.chat.guidance ? "zh" : "en";
    const gate = Promise.withResolvers();
    let calls = 0;
    const reader = respond({
      ...options,
      copy,
      language,
      async *generateText(prompt, signal) {
        calls++;
        assert.equal(prompt, options.prompt);
        assert.equal(signal, options.abortSignal);
        yield "[act";
        yield `ion:email] ${text}`;
        await gate.promise;
      },
    }).getReader();
    assert.equal((await reader.read()).value.type, "start");
    assert.equal((await reader.read()).value.type, "text-start");
    const { value } = await reader.read();
    assert.equal(value.type, "text-delta");
    assert.equal(value.delta, text);
    gate.resolve();
    assert.equal((await reader.read()).value.type, "text-end");
    const finish = (await reader.read()).value;
    assert.equal(finish.type, "finish");
    assert.deepEqual(finish.messageMetadata, {
      declined: false,
      action: "contact",
      guidance: copy.contactOptions,
      context: { language, topic: "hiring", intent: "availability" },
    });
    assert.equal((await reader.read()).done, true);
    assert.equal(calls, 1);
  }
});

test("empty, interrupted and aborted streams cannot publish actions or leak errors", async () => {
  for (const failure of ["empty", "interrupt", "abort"]) {
    const controller = new AbortController();
    const parts = await Array.fromAsync(
      respond({
        ...options,
        abortSignal: controller.signal,
        async *generateText() {
          yield "[action:contact] ";
          if (failure === "empty") return;
          yield "Partial answer";
          if (failure === "abort") controller.abort();
          else throw new Error("private provider details");
        },
      }),
    );
    assert.equal(
      parts.some((part) => part.type === "finish" || part.messageMetadata),
      false,
    );
    assert.deepEqual(parts.at(-1), { type: "error", errorText: "unavailable" });
  }
});

test("a split decline overrides both application and provider suggestions", async () => {
  const parts = await Array.fromAsync(
    respond({
      ...options,
      context: { language: "zh", topic: "education" },
      async *generateText() {
        yield "[action:email][decl";
        yield "ined] 我只回答与工作有关的问题。";
      },
    }),
  );
  assert.deepEqual(parts.at(-1).messageMetadata, {
    declined: true,
    context: { language: "zh", topic: "education" },
  });
  assert.equal(
    parts
      .filter((p) => p.type === "text-delta")
      .map((p) => p.delta)
      .join(""),
    "我只回答与工作有关的问题。",
  );
});

test("a split copyable URL publishes project memory without a button or invitation", async () => {
  const url = projects.find((project) => project.id === "codearmour").links
    .source;
  for (const language of ["en", "zh"]) {
    const parts = await Array.fromAsync(
      respond({
        ...options,
        language,
        copy: language === "zh" ? zh.chat.guidance : en.chat.guidance,
        context: { language, topic: "project", projectId: "starlink" },
        suggested: undefined,
        signals: { projects: ["codearmour"] },
        async *generateText() {
          yield "[action:source:starlink] ";
          yield url.slice(0, 10);
          yield url.slice(10);
        },
      }),
    );
    assert.equal(
      parts
        .filter((p) => p.type === "text-delta")
        .map((p) => p.delta)
        .join(""),
      url,
    );
    assert.deepEqual(parts.at(-1).messageMetadata, {
      declined: false,
      context: {
        language,
        topic: "project",
        projectId: "codearmour",
        intent: "source",
      },
    });
  }
});

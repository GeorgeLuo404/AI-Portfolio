import assert from "node:assert/strict";
import test from "node:test";
import { reportDeadline } from "../../lib/chat/request.ts";
import { loadChat, saveChat } from "../../lib/chat/session.ts";
import { recentMessages, requestMessages } from "../../lib/chat/shared.ts";
import {
  MAX_BODY_BYTES,
  readBody as readChatBody,
} from "../../lib/read-body.ts";
import { readReply } from "./read-reply.mjs";

const encode = (text) => new TextEncoder().encode(text);

function requestWithChunks(...chunks) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    duplex: "half",
    body: ReadableStream.from(chunks),
  });
}

test("English and Chinese requests share the same byte limit", async () => {
  for (const text of ["a".repeat(MAX_BODY_BYTES), `${"中".repeat(21_333)}!`]) {
    const bytes = encode(text);
    assert.equal(bytes.length, MAX_BODY_BYTES);
    // Split a Chinese character between chunks.
    assert.equal(
      await readChatBody(requestWithChunks(bytes.slice(0, 1), bytes.slice(1))),
      text,
    );
    assert.equal(
      await readChatBody(requestWithChunks(bytes, encode("!"))),
      null,
    );
  }
});

test("refusing an oversized request cancels its reader", async () => {
  let cancelled = false;
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(MAX_BODY_BYTES + 1));
    },
    cancel() {
      cancelled = true;
    },
  });
  const request = new Request("http://localhost/api/chat", {
    method: "POST",
    duplex: "half",
    body,
  });
  assert.equal(await readChatBody(request), null);
  assert.equal(cancelled, true);
});

test("a long transcript keeps its earlier messages when preparing a request", () => {
  const transcript = Array.from({ length: 210 }, (_, index) => ({
    id: String(index),
    role: index % 2 ? "assistant" : "user",
  }));
  const recent = recentMessages(transcript);
  assert.deepEqual(recent, transcript.slice(198));
  assert.equal(transcript.length, 210);
});

test("restores text, SDK step boundaries and decline metadata from existing tabs", () => {
  const message = {
    id: "a1",
    role: "assistant",
    parts: [{ type: "step-start" }, { type: "text", text: "你好" }],
    metadata: { declined: true },
  };
  assert.deepEqual(loadChat(JSON.stringify([message])).messages, [message]);
});

test("thinking durations survive a reload without changing chat requests", () => {
  const reply = {
    id: "a1",
    role: "assistant",
    parts: [{ type: "text", text: "你好" }],
  };
  const { messages, durations } = loadChat(saveChat([reply], { a1: "2.1" }));
  assert.deepEqual(messages, [reply]);
  assert.deepEqual(durations, { a1: "2.1" });
});

test("stale or malformed conversations recover as an empty chat", () => {
  for (const raw of [
    null,
    "{",
    "{}",
    "[null]",
    '[{"role":"assistant","id":"x","parts":[{"type":"text","text":{}}]}]',
  ]) {
    assert.deepEqual(loadChat(raw).messages, []);
  }
});

test("deadline aborts produce retryable errors and user stops remain aborts", async () => {
  const abort = { type: "abort" };
  for (const [signal, expected] of [
    [AbortSignal.abort(), { type: "error", errorText: "unavailable" }],
    [new AbortController().signal, abort],
  ]) {
    const stream = ReadableStream.from([abort]).pipeThrough(
      reportDeadline(signal),
    );
    assert.deepEqual(await Array.fromAsync(stream), [expected]);
  }
});

test("live test runner requires text and a normal finish", () => {
  const text = 'data: {"type":"text-delta","delta":"hello"}\n';
  const finish =
    'data: {"type":"finish","messageMetadata":{"declined":false}}\n';
  assert.deepEqual(readReply(text + finish), {
    text: "hello",
    declined: false,
    action: undefined,
    error: null,
  });
  assert.equal(
    readReply(`${text}data: [DONE]\n`).error,
    "missing finish event",
  );
  assert.equal(readReply(finish).error, "empty reply");
  assert.equal(
    readReply(`${text}data: {"type":"finish","finishReason":"length"}\n`).error,
    "unexpected finish: length",
  );
  const crlfStream = `${text}${finish}data: [DONE]\n`.replaceAll("\n", "\r\n");
  assert.equal(readReply(crlfStream).error, null);
  assert.equal(
    readReply(`${text}data: {"type":"abort"}\n`).error,
    "stream aborted",
  );
});

test("reply actions survive reload and old conversations still load", () => {
  const reply = {
    id: "a2",
    role: "assistant",
    parts: [{ type: "text", text: "Contact me" }],
    metadata: { declined: false, action: "contact" },
  };
  assert.deepEqual(loadChat(JSON.stringify([reply])).messages, [reply]);
});

const turn = (id, role, text) => ({
  role,
  id: String(id),
  parts: [{ type: "text", text }],
});

test("a pending question keeps five complete bilingual exchanges at the limit", () => {
  const messages = Array.from({ length: 15 }, (_, i) =>
    i % 2
      ? turn(i, "assistant", "接受录用后一周内。")
      : turn(i, "user", "When can you start?"),
  );
  for (const count of [1, 3, 11, 13, 15]) {
    const history = messages.slice(0, count);
    const request = requestMessages(history);
    assert.deepEqual(
      request.map((m) => m.id),
      history.slice(-11).map((m) => m.id),
    );
    assert.deepEqual(recentMessages(request), request);
    assert.equal(request.at(-1).role, "user");
  }
  const broken = [
    turn(0, "assistant", "orphan"),
    turn(1, "user", "retry"),
    turn(2, "user", "失败"),
    turn(3, "assistant", ""),
    ...messages.slice(-3),
  ];
  assert.deepEqual(
    requestMessages(broken).map((m) => m.id),
    ["12", "13", "14"],
  );
});

test("a legacy bilingual tab upgrades without losing text to unknown parts or bad entries", () => {
  const question = turn(1, "user", "项目截图呢？");
  const answer = turn(2, "assistant", "See the gallery.");
  answer.metadata = { action: "gallery:starlink", guidance: "查看截图。" };
  const extra = { type: "data-evidence", data: { id: "future" } };
  const legacy = JSON.stringify([
    null,
    question,
    {
      ...answer,
      elapsed: "1.2",
      parts: [extra, ...answer.parts],
      providerMetadata: { ignored: true },
    },
  ]);
  const loaded = loadChat(legacy);
  assert.deepEqual(loaded.messages, [question, answer]);
  assert.equal(loaded.canSave, true);
  const saved = saveChat(loaded.messages, loaded.durations);
  assert.equal(JSON.parse(saved).version, 1);
  assert.deepEqual(loadChat(saved), loaded);
  const request = requestMessages([
    question,
    { ...answer, parts: [...answer.parts, extra] },
    turn(3, "user", "More?"),
  ]);
  assert.deepEqual(request[1].metadata.action, "gallery:starlink");
  assert.doesNotMatch(
    JSON.stringify(request),
    /evidence|guidance|elapsed|future/,
  );
});

test("saving whitelists supported fields and a future version is left untouched", () => {
  const messages = Array.from({ length: 43 }, (_, i) =>
    turn(i, i % 2 ? "assistant" : "user", "你好"),
  );
  messages[41].parts.push({ type: "data-evidence", data: "unknown" });
  messages[42].metadata = { action: "email" };
  const raw = saveChat(messages, {});
  assert.doesNotMatch(raw, /unknown|evidence|email/);
  const saved = loadChat(raw);
  assert.equal(saved.messages[0].role, "user");
  assert.equal(saved.messages.length, 39);
  assert.equal(saved.messages.at(-1).id, "42");
  const future = loadChat(JSON.stringify({ version: 2, messages }));
  assert.equal(future.canSave, false);
  assert.deepEqual(future.messages, []);
});

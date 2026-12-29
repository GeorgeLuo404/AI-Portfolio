import assert from "node:assert/strict";
import test from "node:test";
import { reportDeadline } from "../../lib/chat/request.ts";
import { restoreChat } from "../../lib/chat/session.ts";
import { recentMessages } from "../../lib/chat/shared.ts";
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
  assert.deepEqual(restoreChat(JSON.stringify([message])), [message]);
});

test("thinking durations survive a reload without changing chat requests", () => {
  const reply = {
    id: "a1",
    role: "assistant",
    parts: [{ type: "text", text: "你好" }],
  };
  const durations = {};
  assert.deepEqual(
    restoreChat(JSON.stringify([{ ...reply, elapsed: "2.1" }]), durations),
    [reply],
  );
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
    assert.deepEqual(restoreChat(raw), []);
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
  assert.deepEqual(restoreChat(JSON.stringify([reply])), [reply]);
});

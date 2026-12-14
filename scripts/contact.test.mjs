import assert from "node:assert/strict";
import test from "node:test";
import { createSender } from "../lib/contact/send.ts";

const config = {
  key: "test",
  from: "form@example.org",
  to: "owner@example.org",
};
const form = {
  name: "Test",
  email: "sender@example.org",
  message: "你好",
  website: "",
  id: crypto.randomUUID(),
};

test("mail is plain text, replies go to the visitor and retries keep the same key", async () => {
  const calls = [];
  const send = createSender(async (url, opts) => {
    calls.push([url, opts]);
    return Response.json({ id: "accepted" });
  });
  for (let i = 0; i < 2; i++) assert.equal(await send(form, config), 200);
  for (const [url, opts] of calls) {
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(opts.method, "POST");
    assert.equal(opts.headers["Idempotency-Key"], `contact/${form.id}`);
    const payload = JSON.parse(opts.body);
    assert.deepEqual(payload.to, [config.to]);
    assert.equal(payload.from, config.from);
    assert.equal(payload.reply_to, form.email);
    assert.equal(payload.html, undefined);
    assert.match(payload.text, /你好/);
  }
});
test("invalid input and attempts to redirect mail are rejected before sending", async () => {
  let count = 0;
  const send = createSender(async () => {
    count++;
    return Response.error();
  });
  for (const change of [
    { name: " " },
    { email: "bad" },
    { message: " " },
    { message: "x".repeat(1201) },
    { website: "spam" },
    { to: "other@example.org" },
    { id: "bad" },
  ]) {
    assert.equal(await send({ ...form, ...change }, config), 400);
  }
  assert.equal(count, 0);
});
test("provider errors and missing receipts do not report success", async () => {
  for (const deliver of [
    async () => Response.error(),
    async () => Response.json({}),
    async () => {
      throw Error("offline");
    },
  ]) {
    assert.equal(await createSender(deliver)(form, config), 502);
  }
  assert.equal(
    await createSender(async () => new Response(null, { status: 429 }))(
      form,
      config,
    ),
    429,
  );
});
test("limit requests in a burst without tracking visitors", async () => {
  let count = 0;
  const send = createSender(async () => {
    count++;
    return Response.json({ id: "accepted" });
  });
  for (let i = 0; i < 5; i++) assert.equal(await send(form, config), 200);
  assert.equal(await send(form, config), 429);
  assert.equal(count, 5);
});

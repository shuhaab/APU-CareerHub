import assert from "node:assert/strict";
import { test } from "node:test";

const { sendEmail } = await import("../src/lib/email-send.ts");

const msg = { to: "s@example.edu", subject: "Hello", text: "Body" };
const configured = { BREVO_API_KEY: "key-123", EMAIL_FROM: "noreply@example.test" };

function setup(env, fetchImpl) {
  const lines = [];
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    return fetchImpl(url, init);
  };
  return { lines, calls, deps: { env, fetch, log: (l) => lines.push(l) } };
}

test("configured + 200 posts to Brevo and returns sent", async () => {
  const { calls, deps } = setup(configured, async () => new Response("{}", { status: 201 }));
  assert.equal(await sendEmail(msg, deps), "sent");
  assert.equal(calls[0].url, "https://api.brevo.com/v3/smtp/email");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers["api-key"], "key-123");
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    sender: { email: "noreply@example.test" },
    to: [{ email: "s@example.edu" }],
    subject: "Hello",
    textContent: "Body",
  });
});

test("configured + 500 returns failed and logs status without the address", async () => {
  const { lines, deps } = setup(configured, async () => new Response("no", { status: 500 }));
  assert.equal(await sendEmail(msg, deps), "failed");
  assert.deepEqual(lines, ["[email] send failed status=500"]);
});

test("configured + fetch throws returns failed without throwing", async () => {
  const { lines, deps } = setup(configured, async () => {
    throw new Error("timeout for s@example.edu");
  });
  assert.equal(await sendEmail(msg, deps), "failed");
  assert.deepEqual(lines, ["[email] send failed status=error"]);
});

test("unconfigured + emulator logs the message", async () => {
  const { lines, calls, deps } = setup({ NEXT_PUBLIC_FIREBASE_EMULATOR: "1" }, async () => new Response());
  assert.equal(await sendEmail(msg, deps), "logged");
  assert.deepEqual(lines, ["[email] to=s@example.edu subject=Hello"]);
  assert.equal(calls.length, 0);
});

test("unconfigured, not emulator returns skipped without the address", async () => {
  const { lines, deps } = setup({}, async () => new Response());
  assert.equal(await sendEmail(msg, deps), "skipped");
  assert.deepEqual(lines, ["[email] not configured; skipped"]);
});

test("empty to returns skipped and never calls fetch", async () => {
  const { calls, deps } = setup(configured, async () => new Response());
  assert.equal(await sendEmail({ ...msg, to: "" }, deps), "skipped");
  assert.equal(calls.length, 0);
});

test("subject newlines become spaces and length is capped at 150", async () => {
  const { calls, deps } = setup(configured, async () => new Response("{}", { status: 200 }));
  await sendEmail({ ...msg, subject: "A\nB" + "x".repeat(300) }, deps);
  const subject = JSON.parse(calls[0].init.body).subject;
  assert.ok(!subject.includes("\n"));
  assert.equal(subject.length, 150);
  assert.ok(subject.startsWith("A Bxxx"));
});

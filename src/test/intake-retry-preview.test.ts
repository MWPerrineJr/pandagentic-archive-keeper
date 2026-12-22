import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allowedHost,
  previewHost,
  newRun,
  testRequest,
  classify,
} from "../lib/intake-retry-preview";

test("only the exact approved preview hostname is allowed", () => {
  assert.equal(allowedHost(previewHost), true);
  for (const host of [
    "localhost",
    "pandagentic.ai",
    "www.pandagentic.ai",
    "pandagentic-archive-keeper.lovable.app",
    `evil.${previewHost}`,
    `${previewHost}.evil.invalid`,
  ])
    assert.equal(allowedHost(host), false);
});
test("each new run generates fresh UUID v4 identifiers and a fabricated email", () => {
  const a = newRun();
  const b = newRun();
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
  assert.match(a.session, uuid);
  assert.match(a.idempotency, uuid);
  assert.match(a.email, /@example\.invalid$/u);
  assert.notEqual(a.session, b.session);
  assert.notEqual(a.idempotency, b.idempotency);
  assert.notEqual(a.email, b.email);
});
test("replay retains all fields except token; conflict changes only one final period and token", () => {
  const run = newRun();
  const signal = new AbortController().signal;
  const initial = testRequest(run, "initial", "token-one", "public", signal);
  const replay = testRequest(run, "replay", "token-two", "public", signal);
  const conflict = testRequest(run, "conflict", "token-three", "public", signal);
  const a = JSON.parse(initial.body as string);
  const b = JSON.parse(replay.body as string);
  const c = JSON.parse(conflict.body as string);
  assert.deepEqual(b, { ...a, turnstile_token: "token-two" });
  assert.deepEqual(c, { ...a, message: `${a.message}.`, turnstile_token: "token-three" });
  assert.deepEqual(initial.headers, replay.headers);
  assert.deepEqual(initial.headers, conflict.headers);
  assert.equal(new Headers(initial.headers).has("Authorization"), false);
  assert.throws(() =>
    testRequest({ ...run, email: "person@real.com" }, "initial", "token", "public", signal),
  );
});
test("receipts require valid 202 UUID, replay must match accepted ID, conflict expects 409", () => {
  const id = "12345678-1234-4123-8123-123456789abc";
  const receipt = { status: "received", submission_id: id };
  assert.equal(classify(202, receipt, "initial", null).classification, "Received");
  assert.equal(classify(202, receipt, "replay", id).classification, "Replay matched");
  assert.equal(classify(202, receipt, "replay", "different").classification, "Unexpected receipt");
  assert.equal(
    classify(202, { ...receipt, submission_id: "bad" }, "initial", null).submissionId,
    null,
  );
  assert.equal(classify(409, {}, "conflict", id).classification, "Expected conflict");
  assert.equal(classify(429, {}, "initial", null).classification, "Rate limited");
});

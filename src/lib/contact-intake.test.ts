import { test } from "node:test";
import assert from "node:assert/strict";
import {
  companySizes,
  solutionAreas,
  contactSchema,
  fullNameSchema,
  createAttempt,
  intakeRequest,
  isReceipt,
  intakeConfig,
} from "./contact-intake";

// Pure contract tests only: no fetch, endpoint calls, or lead submission.
const fields = {
  name: "Example Person",
  email: "example@example.invalid",
  country: "United States",
  message: "Business need evidence",
  company_size: "1",
  solution_area: "agentic_ai",
  meeting_requested: false,
  turnstile_token: "local-validation-only",
  website: "",
};

test("full name needs first and last name", () => {
  assert.equal(fullNameSchema.safeParse("Example").success, false);
  assert.equal(fullNameSchema.safeParse("Example Person").success, true);
});
test("country is required and accepts exactly the two choices", () => {
  for (const country of ["United States", "Other / not listed"])
    assert.equal(contactSchema.safeParse({ ...fields, country }).success, true);
  for (const country of ["", "Canada"])
    assert.equal(contactSchema.safeParse({ ...fields, country }).success, false);
});
test("company sizes map to the contract numbers and Not sure to null, not a placeholder", () => {
  assert.deepEqual(
    companySizes.map((size) => size.label),
    ["1–9", "10–24", "25–49", "50–99", "100+", "Not sure"],
  );
  const expected = [1, 10, 25, 50, 100, null];
  companySizes.forEach((size, index) =>
    assert.equal(
      contactSchema.parse({ ...fields, company_size: size.value }).company_size,
      expected[index],
    ),
  );
  assert.equal(contactSchema.safeParse({ ...fields, company_size: "" }).success, false);
});
test("solution areas accept the exact contract values", () => {
  assert.deepEqual(
    solutionAreas.map((area) => area.value),
    ["agentic_ai", "saas_business_applications", "automated_workflows"],
  );
  for (const area of solutionAreas)
    assert.equal(contactSchema.safeParse({ ...fields, solution_area: area.value }).success, true);
  assert.equal(contactSchema.safeParse({ ...fields, solution_area: "" }).success, false);
});
test("meeting_requested must be Boolean", () => {
  assert.equal(contactSchema.parse(fields).meeting_requested, false);
  assert.equal(contactSchema.parse({ ...fields, meeting_requested: true }).meeting_requested, true);
  assert.equal(contactSchema.safeParse({ ...fields, meeting_requested: "false" }).success, false);
});
test("business evidence and challenge are required; honeypot is preserved", () => {
  assert.equal(contactSchema.safeParse({ ...fields, message: " " }).success, false);
  assert.equal(contactSchema.safeParse({ ...fields, turnstile_token: "" }).success, false);
  assert.equal(contactSchema.parse(fields).website, "");
});
test("intake stays disabled unless explicitly enabled with all public config", () => {
  assert.equal(intakeConfig({}).enabled, false);
  const publicConfig = {
    VITE_SUPABASE_PUBLISHABLE_KEY: "local-only",
    VITE_TURNSTILE_SITE_KEY: "local-only",
  };
  assert.equal(intakeConfig(publicConfig).enabled, false);
  assert.equal(intakeConfig({ VITE_QUALIFICATION_INTAKE_ENABLED: "true" }).enabled, false);
  assert.equal(
    intakeConfig({ ...publicConfig, VITE_QUALIFICATION_INTAKE_ENABLED: "true" }).enabled,
    true,
  );
  assert.equal(
    intakeConfig({
      ...publicConfig,
      VITE_QUALIFICATION_INTAKE_ENABLED: "true",
      VITE_QUALIFICATION_INTAKE_URL: "http://unsafe.invalid",
    }).enabled,
    false,
  );
});
test("request headers have UUID v4 keys, no bearer, and immutable exact JSON across retries", () => {
  const attempt = createAttempt(contactSchema.parse(fields));
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  assert.match(attempt.session, uuid);
  assert.match(attempt.idempotency, uuid);
  const first = intakeRequest(attempt, "public-only", new AbortController().signal);
  const retry = intakeRequest(attempt, "public-only", new AbortController().signal);
  assert.equal(first.body, retry.body);
  assert.deepEqual(first.headers, retry.headers);
  assert.deepEqual(first.headers, {
    "Content-Type": "application/json",
    apikey: "public-only",
    "x-intake-session": attempt.session,
    "idempotency-key": attempt.idempotency,
  });
  assert.deepEqual(
    Object.keys(JSON.parse(attempt.body) as object).sort(),
    [
      "name",
      "email",
      "country",
      "message",
      "company_size",
      "solution_area",
      "meeting_requested",
      "turnstile_token",
      "website",
    ].sort(),
  );
  assert.equal(Object.isFrozen(attempt), true);
});
test("only a valid 202 received UUID receipt acknowledges an attempt", () => {
  const body = { status: "received", submission_id: "12345678-1234-4123-8123-123456789abc" };
  assert.equal(isReceipt(202, body), true);
  for (const status of [200, 400, 409, 429, 500, 503]) assert.equal(isReceipt(status, body), false);
  assert.equal(isReceipt(202, { ...body, submission_id: "invalid" }), false);
  assert.equal(isReceipt(202, { ...body, status: "qualified" }), false);
});

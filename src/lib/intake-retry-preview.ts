// TEMPORARY: remove together with the unlinked intake-retry route and its test.
import { contactSchema, intakeRequest, isReceipt, type IntakeAttempt } from "./contact-intake";

export const previewHost = "id-preview--d5965623-a88c-4688-bf34-431959c88df5.lovable.app";
export const editorPreviewHost = "d5965623-a88c-4688-bf34-431959c88df5.lovableproject.com";
// Exact matches only: no suffix or wildcard matching.
const allowedHosts: readonly string[] = [previewHost, editorPreviewHost];
export const previewIntakeUrl =
  "https://mbkqwrtplmmsmkypfnvy.supabase.co/functions/v1/qualification-website-intake";
export type RequestKind = "initial" | "replay" | "conflict";
export type TestRun = Readonly<{ session: string; idempotency: string; email: string }>;
export type TestResult = {
  status: number | null;
  classification: string;
  submissionId: string | null;
};

export function allowedHost(hostname: string): boolean {
  return allowedHosts.includes(hostname);
}

export function newRun(): TestRun {
  return Object.freeze({
    session: crypto.randomUUID(),
    idempotency: crypto.randomUUID(),
    email: `intake-test-${crypto.randomUUID()}@example.invalid`,
  });
}

export function testRequest(
  run: TestRun,
  kind: RequestKind,
  token: string,
  key: string,
  signal: AbortSignal,
): RequestInit {
  if (!/^intake-test-[0-9a-f-]+@example\.invalid$/u.test(run.email))
    throw new Error("Synthetic email required");
  const payload = contactSchema.parse({
    name: "Synthetic Tester",
    email: run.email,
    country: "United States",
    message:
      kind === "conflict" ? "Synthetic preview routing test." : "Synthetic preview routing test",
    company_size: "10",
    solution_area: "agentic_ai",
    meeting_requested: false,
    turnstile_token: token,
    website: "",
  });
  const attempt: IntakeAttempt = {
    session: run.session,
    idempotency: run.idempotency,
    body: JSON.stringify(payload),
  };
  return intakeRequest(attempt, key, signal);
}

export function classify(
  status: number,
  body: unknown,
  kind: RequestKind,
  acceptedId: string | null,
): TestResult {
  if (isReceipt(status, body)) {
    const submissionId = (body as { submission_id: string }).submission_id;
    return {
      status,
      submissionId,
      classification:
        kind === "initial"
          ? "Received"
          : kind === "replay" && submissionId === acceptedId
            ? "Replay matched"
            : "Unexpected receipt",
    };
  }
  return {
    status,
    submissionId: null,
    classification:
      status === 409
        ? kind === "conflict"
          ? "Expected conflict"
          : "Conflict / pending"
        : status === 429
          ? "Rate limited"
          : status === 401 || status === 403
            ? "Challenge rejected"
            : status >= 500
              ? "Service unavailable"
              : "Unexpected response",
  };
}

import { z } from "zod";

export const companySizes = [
  { label: "1–9", value: "1" },
  { label: "10–24", value: "10" },
  { label: "25–49", value: "25" },
  { label: "50–99", value: "50" },
  { label: "100+", value: "100" },
  { label: "Not sure", value: "not_sure" },
] as const;

export const solutionAreas = [
  { label: "Agentic AI", value: "agentic_ai" },
  { label: "SaaS business applications", value: "saas_business_applications" },
  { label: "Automated workflows", value: "automated_workflows" },
] as const;

export const fullNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine((name) => name.split(/\s+/u).length >= 2, "Please enter both your first and last name.");

export const contactSchema = z.object({
  name: fullNameSchema,
  email: z.string().trim().email("Enter a valid email address.").max(255),
  country: z.enum(["United States", "Other / not listed"]),
  message: z.string().trim().min(1, "Describe your business need.").max(5000),
  company_size: z
    .enum(["1", "10", "25", "50", "100", "not_sure"])
    .transform((value) => (value === "not_sure" ? null : Number(value))),
  solution_area: z.enum(["agentic_ai", "saas_business_applications", "automated_workflows"]),
  meeting_requested: z.boolean(),
  turnstile_token: z.string().min(1, "Complete the security challenge.").max(2048),
  website: z.string().max(200),
});

export type ContactPayload = z.output<typeof contactSchema>;
export type IntakeAttempt = Readonly<{ session: string; idempotency: string; body: string }>;

export function createAttempt(payload: ContactPayload): IntakeAttempt {
  return Object.freeze({
    session: crypto.randomUUID(),
    idempotency: crypto.randomUUID(),
    body: JSON.stringify(payload),
  });
}

export function intakeRequest(
  attempt: IntakeAttempt,
  publishableKey: string,
  signal: AbortSignal,
): RequestInit {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: publishableKey,
      "x-intake-session": attempt.session,
      "idempotency-key": attempt.idempotency,
    },
    body: attempt.body,
    signal,
    credentials: "omit",
    redirect: "error",
  };
}

const receiptSchema = z.object({ status: z.literal("received"), submission_id: z.string().uuid() });
export function isReceipt(status: number, body: unknown): boolean {
  return status === 202 && receiptSchema.safeParse(body).success;
}

export function responseMessage(status: number): string {
  if (status === 400 || status === 422)
    return "The service could not validate this request. Please contact us directly by email.";
  if (status === 401 || status === 403)
    return "The security challenge could not be verified. Please contact us directly by email.";
  if (status === 409)
    return "This request is still pending or conflicts with an existing attempt. Please retry later; the same request will be retained.";
  if (status === 429) return "Too many requests. Please wait before retrying the same request.";
  if (status >= 500)
    return "The service is temporarily unavailable. Please retry later; the same request will be retained.";
  return "The service is unavailable. Receipt has not been confirmed. Please retry later or contact us directly by email.";
}

export function intakeConfig(env: {
  VITE_QUALIFICATION_INTAKE_ENABLED?: string;
  VITE_QUALIFICATION_INTAKE_URL?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  VITE_TURNSTILE_SITE_KEY?: string;
}) {
  const url =
    env.VITE_QUALIFICATION_INTAKE_URL?.trim() ||
    "https://axwwkjwpjpfwsgqupruf.supabase.co/functions/v1/qualification-website-intake";
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || "";
  const siteKey = env.VITE_TURNSTILE_SITE_KEY?.trim() || "";
  const validUrl =
    z.string().url().safeParse(url).success &&
    url.startsWith("https://") &&
    !new URL(url).username &&
    !new URL(url).password;
  return {
    url,
    key,
    siteKey,
    enabled:
      env.VITE_QUALIFICATION_INTAKE_ENABLED === "true" && Boolean(key && siteKey && validUrl),
  };
}

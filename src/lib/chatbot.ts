import { z } from "zod";
import { CONTACT_EMAIL, links } from "@/data/site";

export const CHATBOT_MAX_MESSAGES = 10;
export const CHATBOT_MAX_MESSAGE_LENGTH = 1_000;
export const CHATBOT_RATE_LIMIT = 12;
export const CHATBOT_RATE_WINDOW_MS = 60_000;

export const chatbotMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(CHATBOT_MAX_MESSAGE_LENGTH),
});

export const chatbotRequestSchema = z.object({
  messages: z.array(chatbotMessageSchema).min(1).max(CHATBOT_MAX_MESSAGES),
});

export type ChatbotMessage = z.infer<typeof chatbotMessageSchema>;

export type ChatbotSource = {
  label: string;
  href: string;
  external: boolean;
};

export type ChatbotRateLimitEntry = {
  count: number;
  resetAt: number;
};

const outputContentSchema = z.object({
  type: z.string().optional(),
  text: z.string().optional(),
  refusal: z.string().optional(),
});

const responsePayloadSchema = z.object({
  output: z
    .array(
      z.object({
        type: z.string().optional(),
        content: z.array(outputContentSchema).optional(),
      }),
    )
    .optional(),
});

export function extractChatbotOutput(payload: unknown): string | null {
  const parsed = responsePayloadSchema.safeParse(payload);
  if (!parsed.success) return null;

  const text = parsed.data.output
    ?.flatMap((item) => item.content ?? [])
    .map((content) => {
      if (content.type === "refusal") return content.refusal;
      if (content.type === "output_text") return content.text;
      return undefined;
    })
    .filter((content): content is string => Boolean(content?.trim()))
    .join("\n")
    .trim();

  return text || null;
}

export function removeGeneratedEmailAddresses(text: string): string {
  return text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/giu, "the email link below");
}

export function consumeChatbotRateLimit(
  entries: Map<string, ChatbotRateLimitEntry>,
  identifier: string,
  now: number,
): boolean {
  const current = entries.get(identifier);
  if (!current || current.resetAt <= now) {
    entries.set(identifier, { count: 1, resetAt: now + CHATBOT_RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= CHATBOT_RATE_LIMIT) return false;

  entries.set(identifier, { ...current, count: current.count + 1 });
  return true;
}

export function clearExpiredChatbotRateLimits(
  entries: Map<string, ChatbotRateLimitEntry>,
  now: number,
): void {
  for (const [identifier, entry] of entries) {
    if (entry.resetAt <= now) entries.delete(identifier);
  }
}

export function chatbotSourcesForMessage(message: string): ChatbotSource[] {
  const query = message.toLowerCase();
  const projectSources: Array<{ terms: RegExp; sources: ChatbotSource[] }> = [
    {
      terms: /\b(rag|retrieval|documentation assistant|data science docs)\b/u,
      sources: [
        { label: "Data Science Docs Assistant", href: links.ragApp, external: true },
        { label: "Project source", href: links.ragSource, external: true },
      ],
    },
    {
      terms: /\b(fraud|transaction scorer|mobile money)\b/u,
      sources: [
        { label: "Fraud Detection dashboard", href: links.fraudDashboard, external: true },
        { label: "Project source", href: links.fraudDashboardSource, external: true },
      ],
    },
    {
      terms: /\b(churn|customer retention)\b/u,
      sources: [
        { label: "Churn dashboard", href: links.churnDashboard, external: true },
        { label: "Project source", href: links.churnDashboardSource, external: true },
      ],
    },
    {
      terms: /\b(stock|portfolio|aapl|msft|googl|nvda|tsla)\b/u,
      sources: [
        { label: "Stock Analysis dashboard", href: links.stockDashboard, external: true },
        { label: "Project source", href: links.stockDashboardSource, external: true },
      ],
    },
    {
      terms: /\b(retail|sales|forecast|arima)\b/u,
      sources: [
        { label: "Sales Analysis dashboard", href: links.dashboard, external: true },
        { label: "Project source", href: links.dashboardSource, external: true },
      ],
    },
    {
      terms: /\b(x-ray|xray|chest xray|lung)\b/u,
      sources: [
        {
          label: "X-Ray Analysis project",
          href: "https://github.com/MWPerrineJr/completed-projects/tree/main/XRay%20Analysis",
          external: true,
        },
      ],
    },
    {
      terms: /\b(standing chair|barber|booking marketplace)\b/u,
      sources: [
        { label: "The Standing Chair", href: links.standingChair, external: true },
        { label: "Demo", href: links.standingChairDemo, external: true },
      ],
    },
  ];

  const projectMatch = projectSources.find(({ terms }) => terms.test(query));
  if (projectMatch) return projectMatch.sources;

  if (/\b(service|workflow|automation|agent|consult|n8n|saas)\b/u.test(query)) {
    return [
      { label: "Services", href: "/workflows", external: false },
      { label: "SaaS applications", href: "/saas", external: false },
      { label: "Contact", href: "/contact", external: false },
    ];
  }

  if (/\b(education|degree|certif|credential|experience|career|background|skill)\b/u.test(query)) {
    return [
      { label: "About Michael", href: "/about", external: false },
      { label: "Experience", href: "/experience", external: false },
      { label: "LinkedIn profile", href: links.linkedin, external: true },
    ];
  }

  if (/\b(contact|email|reach out|talk with)\b/u.test(query)) {
    return [
      { label: "Contact", href: "/contact", external: false },
      { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, external: false },
    ];
  }

  if (/\b(michael|pandagentic|founder|who are you|about)\b/u.test(query)) {
    return [
      { label: "About Michael", href: "/about", external: false },
      { label: "Services", href: "/workflows", external: false },
      { label: "Projects", href: "/projects", external: false },
    ];
  }

  return [
    { label: "Projects", href: "/projects", external: false },
    { label: "Contact", href: "/contact", external: false },
  ];
}

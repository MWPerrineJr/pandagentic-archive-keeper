import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CHATBOT_MAX_MESSAGE_LENGTH,
  CHATBOT_RATE_LIMIT,
  CHATBOT_RATE_WINDOW_MS,
  chatbotRequestSchema,
  chatbotSourcesForMessage,
  clearExpiredChatbotRateLimits,
  consumeChatbotRateLimit,
  extractChatbotOutput,
  removeGeneratedEmailAddresses,
  type ChatbotRateLimitEntry,
} from "./chatbot";

test("chatbot input accepts a short conversation and rejects oversized messages", () => {
  const valid = { messages: [{ role: "user", content: "What projects are public?" }] };
  assert.equal(chatbotRequestSchema.safeParse(valid).success, true);
  assert.equal(
    chatbotRequestSchema.safeParse({
      messages: [{ role: "user", content: "x".repeat(CHATBOT_MAX_MESSAGE_LENGTH + 1) }],
    }).success,
    false,
  );
  assert.equal(chatbotRequestSchema.safeParse({ messages: [] }).success, false);
});

test("OpenAI response parsing extracts output text and refusals without assuming output order", () => {
  const output = extractChatbotOutput({
    output: [
      { type: "reasoning", content: [] },
      { type: "message", content: [{ type: "output_text", text: "Grounded answer." }] },
    ],
  });
  assert.equal(output, "Grounded answer.");
  assert.equal(
    extractChatbotOutput({
      output: [
        { type: "message", content: [{ type: "refusal", refusal: "I can’t help with that." }] },
      ],
    }),
    "I can’t help with that.",
  );
  assert.equal(extractChatbotOutput({ output: [{ type: "reasoning" }] }), null);
  assert.equal(extractChatbotOutput(null), null);
});

test("generated email addresses are replaced by the fixed email-link instruction", () => {
  assert.equal(
    removeGeneratedEmailAddresses("Write to person@example.com for details."),
    "Write to the email link below for details.",
  );
  assert.equal(
    removeGeneratedEmailAddresses("No email address included."),
    "No email address included.",
  );
});

test("chatbot rate limit blocks requests after the configured window quota and resets", () => {
  const entries = new Map<string, ChatbotRateLimitEntry>();
  const now = 10_000;
  for (let request = 0; request < CHATBOT_RATE_LIMIT; request++) {
    assert.equal(consumeChatbotRateLimit(entries, "visitor", now), true);
  }
  assert.equal(consumeChatbotRateLimit(entries, "visitor", now), false);
  assert.equal(consumeChatbotRateLimit(entries, "visitor", now + CHATBOT_RATE_WINDOW_MS), true);
  clearExpiredChatbotRateLimits(entries, now + CHATBOT_RATE_WINDOW_MS * 2);
  assert.equal(entries.has("visitor"), false);
});

test("source links come from code for project and contact topics", () => {
  const fraudSources = chatbotSourcesForMessage("Show me the fraud model");
  assert.equal(fraudSources[0]?.label, "Fraud Detection dashboard");
  assert.equal(fraudSources[0]?.external, true);

  const serviceSources = chatbotSourcesForMessage("What n8n services do you offer?");
  assert.deepEqual(
    serviceSources.map((source) => source.href),
    ["/workflows", "/saas", "/contact"],
  );

  const contactSources = chatbotSourcesForMessage("How can I contact Michael?");
  assert.equal(contactSources[1]?.href, "mailto:michael@pandagentic.ai");
});

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Bot, ExternalLink, Mail, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL } from "@/data/site";
import { sendChatbotMessage } from "@/lib/chatbot.server";
import type { ChatbotMessage, ChatbotSource } from "@/lib/chatbot";

type DisplayMessage = ChatbotMessage & {
  id: number;
  sources?: ChatbotSource[];
};

const suggestions = [
  "What does Pandagentic do?",
  "Show me the project work",
  "How can I contact Michael?",
];

function failureMessage(reason: "invalid" | "rate-limit" | "not-configured" | "unavailable") {
  if (reason === "rate-limit")
    return "That’s a lot of questions at once. Please wait a minute and try again.";
  if (reason === "not-configured")
    return "The AI assistant is not configured right now. You can email Michael directly below.";
  if (reason === "invalid") return "I couldn’t read that message. Please try again.";
  return "The assistant is temporarily unavailable. Please try again or email Michael below.";
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);
  const nextMessageId = useRef(0);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) toggleRef.current?.focus();
      wasOpenRef.current = false;
      return;
    }
    wasOpenRef.current = true;
    inputRef.current?.focus();
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, sending]);

  async function submitMessage(messageText: string) {
    const content = messageText.trim();
    if (!content || sending) return;

    const nextMessages: DisplayMessage[] = [
      ...messages,
      { id: nextMessageId.current++, role: "user" as const, content },
    ].slice(-10);
    setMessages(nextMessages);
    setDraft("");
    setSending(true);

    try {
      const result = await sendChatbotMessage({
        data: {
          messages: nextMessages.map(({ role, content: itemContent }) => ({
            role,
            content: itemContent,
          })),
        },
      });
      const assistantMessage: Omit<DisplayMessage, "id"> = result.ok
        ? { role: "assistant" as const, content: result.answer, sources: result.sources }
        : {
            role: "assistant" as const,
            content: failureMessage(result.reason),
            sources: [{ label: "Email Michael", href: `mailto:${CONTACT_EMAIL}`, external: false }],
          };
      setMessages((current) =>
        [...current, { ...assistantMessage, id: nextMessageId.current++ }].slice(-10),
      );
    } catch {
      const fallbackMessage: DisplayMessage = {
        id: nextMessageId.current++,
        role: "assistant",
        content: failureMessage("unavailable"),
        sources: [{ label: "Email Michael", href: `mailto:${CONTACT_EMAIL}`, external: false }],
      };
      setMessages((current) => [...current, fallbackMessage].slice(-10));
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage(draft);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage(draft);
    }
  }

  return (
    <aside className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open ? (
        <section
          id="digital-assistant-panel"
          role="dialog"
          aria-label="Pandagentic digital assistant"
          className="flex h-[min(36rem,calc(100dvh-6rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-primary/30 bg-card shadow-glow backdrop-blur-md"
        >
          <header className="flex items-start justify-between gap-3 border-b border-border/70 p-4">
            <div>
              <p className="font-semibold">Pandagentic assistant</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Ask about Michael, services, or public project work.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="-mr-2 -mt-2 shrink-0"
              aria-label="Close digital assistant"
              onClick={() => setOpen(false)}
            >
              <X />
            </Button>
          </header>

          <div
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4"
            aria-live="polite"
          >
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="max-w-[90%] rounded-lg bg-muted px-3 py-2 text-sm leading-relaxed">
                  Hi. I can help with questions about Michael, Pandagentic, and public projects. If
                  you want to discuss a project, email Michael at {CONTACT_EMAIL}.
                </p>
                <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="rounded-full border border-border px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-50"
                      disabled={sending}
                      onClick={() => void submitMessage(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((message) => (
              <div
                key={message.id}
                className={message.role === "user" ? "ml-8 self-end" : "mr-2 self-start"}
              >
                <p
                  className={
                    message.role === "user"
                      ? "rounded-lg bg-primary px-3 py-2 text-sm leading-relaxed text-primary-foreground"
                      : "rounded-lg bg-muted px-3 py-2 text-sm leading-relaxed"
                  }
                >
                  {message.content}
                </p>
                {message.sources?.length ? (
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 px-1">
                    {message.sources.map((source) => (
                      <a
                        key={`${source.label}-${source.href}`}
                        className="inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
                        href={source.href}
                        target={source.external ? "_blank" : undefined}
                        rel={source.external ? "noreferrer" : undefined}
                      >
                        {source.label}
                        {source.external ? <ExternalLink className="h-3 w-3" /> : null}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {sending ? (
              <p className="mr-2 self-start rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                Thinking…
              </p>
            ) : null}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border/70 p-3">
            <form className="flex items-end gap-2" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="assistant-message">
                Your message
              </label>
              <textarea
                id="assistant-message"
                ref={inputRef}
                value={draft}
                maxLength={1_000}
                rows={2}
                placeholder="Ask a question…"
                className="min-h-11 min-w-0 flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleInputKeyDown}
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                disabled={!draft.trim() || sending}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Shift + Enter for a new line</span>
              <a
                className="inline-flex shrink-0 items-center gap-1 text-primary hover:underline"
                href={`mailto:${CONTACT_EMAIL}`}
              >
                <Mail className="h-3 w-3" /> Email Michael
              </a>
            </div>
          </div>
        </section>
      ) : null}

      <Button
        ref={toggleRef}
        type="button"
        size="icon"
        className="h-12 w-12 rounded-full shadow-glow"
        aria-label={open ? "Hide digital assistant" : "Open digital assistant"}
        aria-expanded={open}
        aria-controls="digital-assistant-panel"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
      </Button>
    </aside>
  );
}

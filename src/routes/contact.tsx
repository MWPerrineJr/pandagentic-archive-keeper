import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ExternalLink, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ContactTurnstile } from "@/components/ContactTurnstile";
import { CONTACT_EMAIL, links } from "@/data/site";
import {
  companySizes,
  solutionAreas,
  fullNameSchema,
  contactSchema,
  createAttempt,
  intakeRequest,
  intakeConfig,
  isReceipt,
  responseMessage,
  type IntakeAttempt,
} from "@/lib/contact-intake";
// TEMPORARY preview-only intake test: remove these two imports and the block marked below.
import { previewIntakeHost, type PreviewIntake } from "@/lib/preview-intake";
import { getPreviewIntake } from "@/lib/preview-intake.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Pandagentic" },
      {
        name: "description",
        content:
          "Tell Pandagentic about the process you want automated or the product you want built.",
      },
      { property: "og:title", content: "Contact | Pandagentic" },
      {
        property: "og:description",
        content:
          "Tell Pandagentic about the process you want automated or the product you want built.",
      },
      { property: "og:url", content: "/contact" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [message, setMessage] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [solutionArea, setSolutionArea] = useState("");
  const [meetingRequested, setMeetingRequested] = useState(false);
  const [website, setWebsite] = useState("");
  const [token, setToken] = useState("");
  const [challengeError, setChallengeError] = useState("");
  const [nameError, setNameError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(false);
  const [received, setReceived] = useState(false);
  const attempt = useRef<IntakeAttempt | null>(null);
  const sending = useRef(false);
  // TEMPORARY preview-only intake test: asks the server only on the one approved hostname.
  const loadPreview = useServerFn(getPreviewIntake);
  const [preview, setPreview] = useState<PreviewIntake | null>(null);
  useEffect(() => {
    if (window.location.hostname !== previewIntakeHost) return;
    let active = true;
    loadPreview()
      .then((value) => {
        if (active) setPreview(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [loadPreview]);
  const config = preview ? { ...preview, enabled: true } : intakeConfig(import.meta.env);
  const selectClass =
    "flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

  function validateName(value: string) {
    const error = fullNameSchema.safeParse(value).success
      ? ""
      : "Please enter both your first and last name (up to 100 characters).";
    setNameError(error);
    return error;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!config.enabled || sending.current || received) return;
    if (!attempt.current) {
      if (validateName(name)) return;
      if (!token) {
        setChallengeError("Complete the security challenge before sending your request.");
        return;
      }
      const parsed = contactSchema.safeParse({
        name,
        email,
        country,
        message,
        company_size: companySize,
        solution_area: solutionArea,
        meeting_requested: meetingRequested,
        turnstile_token: token,
        website,
      });
      if (!parsed.success) {
        setFeedback("Please complete all required fields with valid information.");
        return;
      }
      attempt.current = createAttempt(parsed.data);
      setLocked(true);
    }
    const currentAttempt = attempt.current;
    if (!currentAttempt) return;
    sending.current = true;
    setBusy(true);
    setFeedback("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(
        config.url,
        intakeRequest(currentAttempt, config.key, controller.signal),
      );
      const body: unknown = await response.json().catch(() => null);
      if (isReceipt(response.status, body)) {
        attempt.current = null;
        setReceived(true);
        setFeedback("Your request was received.");
      } else {
        setFeedback(responseMessage(response.status));
      }
    } catch {
      setFeedback(
        "Receipt has not been confirmed because the service could not be reached or timed out. Please retry later; the exact same request will be retained.",
      );
    } finally {
      window.clearTimeout(timeout);
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="container py-16 lg:py-24">
      <div className="max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">Contact</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Let’s talk about the work</h1>
        <p className="mt-4 text-muted-foreground">
          Share a little about the process you want automated or the product you want built.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Send a message</CardTitle>
            <CardDescription>Tell us about your company and business need.</CardDescription>
          </CardHeader>
          <CardContent>
            {!config.enabled && (
              <p
                role="status"
                className="mb-6 rounded-md border border-border bg-muted p-4 text-sm text-muted-foreground"
              >
                Online requests are not available in this preview. Nothing will be sent. Please
                email us directly to get in touch.
              </p>
            )}
            <form className="space-y-5" onSubmit={onSubmit} aria-busy={busy}>
              <fieldset disabled={locked} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    name="name"
                    required
                    maxLength={100}
                    aria-describedby="name-help"
                    aria-invalid={Boolean(nameError)}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      event.target.setCustomValidity("");
                      setNameError("");
                    }}
                    onBlur={(event) =>
                      event.target.setCustomValidity(validateName(event.target.value))
                    }
                    autoComplete="name"
                  />
                  <p
                    id="name-help"
                    className={
                      nameError ? "text-sm text-destructive" : "text-sm text-muted-foreground"
                    }
                  >
                    {nameError || "First and last name are required."}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={255}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Company country</Label>
                  <select
                    id="country"
                    name="country"
                    required
                    value={country}
                    onChange={(event) => setCountry(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">Select a country</option>
                    <option value="United States">United States</option>
                    <option value="Other / not listed">Other / not listed</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company_size">Company size</Label>
                  <select
                    id="company_size"
                    name="company_size"
                    required
                    value={companySize}
                    onChange={(event) => setCompanySize(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">Select company size</option>
                    {companySizes.map((size) => (
                      <option key={size.value} value={size.value}>
                        {size.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="solution_area">Solution area</Label>
                  <select
                    id="solution_area"
                    name="solution_area"
                    required
                    value={solutionArea}
                    onChange={(event) => setSolutionArea(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">Select a solution area</option>
                    {solutionAreas.map((area) => (
                      <option key={area.value} value={area.value}>
                        {area.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Business-need message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    required
                    maxLength={5000}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                  />
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="meeting_requested"
                    name="meeting_requested"
                    checked={meetingRequested}
                    onCheckedChange={(checked) => setMeetingRequested(checked === true)}
                  />
                  <Label htmlFor="meeting_requested" className="leading-5">
                    I’d like to request a meeting
                  </Label>
                </div>
                <input
                  type="hidden"
                  name="website"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </fieldset>
              {config.enabled && !locked && (
                <ContactTurnstile
                  siteKey={config.siteKey}
                  onToken={setToken}
                  onError={setChallengeError}
                />
              )}
              {challengeError && !locked && (
                <p role="alert" className="text-sm text-destructive">
                  {challengeError}
                </p>
              )}
              {locked && !received && (
                <p className="text-sm text-muted-foreground">
                  Your pending request is unchanged. Retrying will send the same request.
                </p>
              )}
              {feedback && (
                <p
                  role={received ? "status" : "alert"}
                  className={received ? "text-sm text-primary" : "text-sm text-destructive"}
                >
                  {feedback}
                </p>
              )}
              <Button type="submit" size="lg" disabled={!config.enabled || busy || received}>
                <Mail />{" "}
                {busy ? "Sending…" : locked && !received ? "Retry request" : "Send request"}
              </Button>
              <p className="text-xs leading-relaxed text-muted-foreground">
                We keep your request private and never sell your data. By sending it, you
                acknowledge our{" "}
                <Link
                  className="text-primary underline underline-offset-4"
                  to="/legal"
                  target="_blank"
                  aria-label="terms, privacy, and data protection notice (opens in a new tab)"
                >
                  terms, privacy, and data protection notice
                </Link>
                . Please leave out sensitive information.
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-section-glow">
            <CardHeader>
              <CardTitle className="text-lg">Direct</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <a
                className="flex items-center gap-2 text-primary hover:underline"
                href={`mailto:${CONTACT_EMAIL}`}
              >
                <Mail className="h-4 w-4" />
                {CONTACT_EMAIL}
              </a>
              <p className="text-muted-foreground">
                Prefer email? Write directly and we will follow up.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Elsewhere</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <a
                className="inline-flex items-center gap-1 text-primary hover:underline"
                href={links.linkedin}
              >
                LinkedIn <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                className="inline-flex items-center gap-1 text-primary hover:underline"
                href={links.github}
              >
                GitHub <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                className="inline-flex items-center gap-1 text-primary hover:underline"
                href={links.huggingface}
              >
                Hugging Face <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// TEMPORARY: delete this route, src/lib/intake-retry-preview.ts and its test to remove.
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactTurnstile } from "@/components/ContactTurnstile";
import { intakeConfig } from "@/lib/contact-intake";
import {
  allowedHost,
  classify,
  newRun,
  previewIntakeUrl,
  testRequest,
  type RequestKind,
  type TestResult,
} from "@/lib/intake-retry-preview";

export const Route = createFileRoute("/__preview/intake-retry")({
  head: () => ({
    meta: [
      { title: "Temporary intake test | Pandagentic" },
      { name: "description", content: "Temporary isolated preview intake retry test." },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { property: "og:title", content: "Temporary intake test | Pandagentic" },
      { property: "og:description", content: "Temporary isolated preview intake retry test." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PreviewRoute,
});

function Unavailable() {
  return (
    <div className="container py-24">
      <h1 className="text-3xl font-semibold">Page not found</h1>
    </div>
  );
}

function PreviewRoute() {
  return (
    <ClientOnly fallback={<Unavailable />}>
      <HostGate />
    </ClientOnly>
  );
}

function HostGate() {
  return allowedHost(window.location.hostname) ? <RetryHarness /> : <Unavailable />;
}

function RetryHarness() {
  const [run, setRun] = useState(newRun);
  const [pending, setPending] = useState<RequestKind | null>(null);
  const [challengeNumber, setChallengeNumber] = useState(0);
  const [challengeError, setChallengeError] = useState("");
  const [results, setResults] = useState<Array<TestResult & { kind: RequestKind }>>([]);
  const [acceptedId, setAcceptedId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const requestLock = useRef(false);
  const tokenConsumed = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const config = intakeConfig(import.meta.env);
  // Deliberately independent of Contact's enable flag, but pinned to the isolated preview URL.
  const configured = Boolean(config.key && config.siteKey && config.url === previewIntakeUrl);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);

  const onToken = useCallback(
    async (token: string) => {
      if (
        !token ||
        !pending ||
        tokenConsumed.current ||
        !allowedHost(window.location.hostname) ||
        !configured
      )
        return;
      tokenConsumed.current = true;
      setSending(true);
      const abort = new AbortController();
      controller.current = abort;
      const timeout = window.setTimeout(() => abort.abort(), 20000);
      let result: TestResult;
      try {
        const response = await fetch(
          config.url,
          testRequest(run, pending, token, config.key, abort.signal),
        );
        const body: unknown = await response.json().catch(() => null);
        result = classify(response.status, body, pending, acceptedId);
      } catch {
        result = {
          status: null,
          classification: "Network error / timeout; no automatic retry",
          submissionId: null,
        };
      } finally {
        window.clearTimeout(timeout);
        controller.current = null;
      }
      if (!mounted.current) return;
      if (pending === "initial" && result.classification === "Received")
        setAcceptedId(result.submissionId);
      setResults((previous) => [...previous, { ...result, kind: pending }]);
      setPending(null);
      setSending(false);
      requestLock.current = false;
    },
    [pending, configured, config.url, config.key, run, acceptedId],
  );

  function prepare(kind: RequestKind) {
    if (requestLock.current || !configured || !allowedHost(window.location.hostname)) return;
    if ((kind === "initial" && acceptedId) || (kind !== "initial" && !acceptedId)) return;
    requestLock.current = true;
    tokenConsumed.current = false;
    setChallengeError("");
    setChallengeNumber((previous) => previous + 1);
    setPending(kind);
  }

  function reset() {
    if (requestLock.current) return;
    setRun(newRun());
    setResults([]);
    setAcceptedId(null);
    setChallengeError("");
  }

  return (
    <div className="container max-w-3xl space-y-6 py-16">
      <h1 className="text-3xl font-semibold">Temporary intake retry test</h1>
      <p className="rounded-md border border-border bg-muted p-4 text-sm">
        Warning: these controls send fabricated test requests to the isolated preview branch. Never
        enter real personal or business data. Each request needs a fresh security challenge and
        sends one POST only.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Current test run</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 break-all text-sm">
          <p>
            Session: <span data-testid="run-session">{run.session}</span>
          </p>
          <p>
            Idempotency key: <span data-testid="run-idempotency">{run.idempotency}</span>
          </p>
          <p>
            Synthetic email: <span data-testid="run-email">{run.email}</span>
          </p>
          <p>
            Fixed synthetic business fields; meeting requested is false. Conflict changes only the
            message by adding one final period. Only the challenge token changes for replay.
          </p>
        </CardContent>
      </Card>
      {!configured && (
        <p role="status">
          Preview intake public configuration is missing or does not point to the isolated preview
          branch. Requests are disabled.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          disabled={!configured || Boolean(pending) || Boolean(acceptedId)}
          onClick={() => prepare("initial")}
        >
          Initial request
        </Button>
        <Button
          disabled={!configured || Boolean(pending) || !acceptedId}
          onClick={() => prepare("replay")}
        >
          Same-payload replay
        </Button>
        <Button
          disabled={!configured || Boolean(pending) || !acceptedId}
          onClick={() => prepare("conflict")}
        >
          Changed-payload conflict
        </Button>
        <Button variant="outline" disabled={Boolean(pending)} onClick={reset}>
          Reset / new run
        </Button>
      </div>
      {pending && (
        <div className="space-y-3">
          <p role="status">
            {sending
              ? "Sending one test request…"
              : "Complete the fresh security challenge to send one test request."}
          </p>
          {!sending && (
            <ContactTurnstile
              key={challengeNumber}
              siteKey={config.siteKey}
              onToken={onToken}
              onError={setChallengeError}
            />
          )}
          {challengeError && <p role="alert">{challengeError}</p>}
          {!sending && (
            <Button
              variant="outline"
              onClick={() => {
                tokenConsumed.current = true;
                requestLock.current = false;
                setPending(null);
                setChallengeError("");
              }}
            >
              Cancel challenge
            </Button>
          )}
        </div>
      )}
      <section aria-label="Test results" aria-live="polite" className="space-y-3">
        {results.map((result, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="text-base">{result.kind}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 break-all text-sm">
              <p>Status: {result.status ?? "Not received"}</p>
              <p>Classification: {result.classification}</p>
              <p>Submission ID: {result.submissionId ?? "None"}</p>
            </CardContent>
          </Card>
        ))}
      </section>
      <p className="text-xs text-muted-foreground">
        Temporary removal: delete this unlinked route, its intake-retry-preview helper and test. No
        navigation or sitemap entries were added.
      </p>
    </div>
  );
}

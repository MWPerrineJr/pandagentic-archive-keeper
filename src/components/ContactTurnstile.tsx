import { useEffect, useRef } from "react";

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      size: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      "timeout-callback": () => void;
    },
  ) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export function ContactTurnstile({
  siteKey,
  onToken,
  onError,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  onError: (message: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let widget: string | undefined;
    let cancelled = false;
    const render = () => {
      if (cancelled || !container.current || !window.turnstile || widget !== undefined) return;
      widget = window.turnstile.render(container.current, {
        sitekey: siteKey,
        action: "contact",
        size: "flexible",
        callback: (token) => {
          onToken(token);
          onError("");
        },
        "expired-callback": () => {
          onToken("");
          onError("The security challenge expired. Please complete it again.");
        },
        "error-callback": () => {
          onToken("");
          onError(
            "The security challenge is unavailable. Please try again later or email us directly.",
          );
        },
        "timeout-callback": () => {
          onToken("");
          onError("The security challenge timed out. Please complete it again.");
        },
      });
    };
    let script = document.querySelector<HTMLScriptElement>("script[data-contact-turnstile]");
    const created = !script;
    if (!script) {
      script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset["contactTurnstile"] = "true";
    }
    const fail = () =>
      onError(
        "The security challenge could not load. Please try again later or email us directly.",
      );
    script.addEventListener("load", render);
    script.addEventListener("error", fail);
    if (created) document.head.appendChild(script);
    render();
    return () => {
      cancelled = true;
      script?.removeEventListener("load", render);
      script?.removeEventListener("error", fail);
      if (widget !== undefined) window.turnstile?.remove(widget);
    };
  }, [siteKey, onToken, onError]);
  return <div ref={container} aria-label="Security challenge" className="min-h-16 w-full" />;
}

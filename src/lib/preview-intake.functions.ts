// TEMPORARY: see preview-intake.ts for the removal note.
import { createServerFn } from "@tanstack/react-start";
import { getRequest, setResponseHeader } from "@tanstack/react-start/server";
import { resolvePreviewIntake } from "./preview-intake";

// Reads preview-only project settings at request time. Values are public browser
// configuration kept out of the repository; nothing is returned to any other hostname.
export const getPreviewIntake = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  const enabled = process.env["INTAKE_PREVIEW_ENABLED"];
  const hostname = new URL(getRequest().url).hostname;
  const config = resolvePreviewIntake(
    {
      enabled,
      key: process.env["INTAKE_PREVIEW_PUBLISHABLE_KEY"],
      siteKey: process.env["INTAKE_PREVIEW_TURNSTILE_SITE_KEY"],
    },
    hostname,
  );
  if (!config && enabled === "true") {
    console.warn(`Preview intake stays off for request hostname "${hostname}".`);
  }
  return config;
});

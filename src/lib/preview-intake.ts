// TEMPORARY: preview-only switch for one controlled intake test. Remove this file,
// preview-intake.functions.ts, its test, and the preview lines in routes/contact.tsx.
import { previewHost, previewIntakeUrl } from "./intake-retry-preview";

export const previewIntakeHost = previewHost;
export type PreviewIntake = { url: string; key: string; siteKey: string };

/** Fails closed: every setting must be present and the hostname must match exactly. */
export function resolvePreviewIntake(
  settings: {
    enabled?: string | undefined;
    key?: string | undefined;
    siteKey?: string | undefined;
  },
  hostname: string,
): PreviewIntake | null {
  const key = settings.key?.trim() ?? "";
  const siteKey = settings.siteKey?.trim() ?? "";
  if (settings.enabled !== "true" || !key || !siteKey || hostname !== previewIntakeHost) {
    return null;
  }
  return { url: previewIntakeUrl, key, siteKey };
}

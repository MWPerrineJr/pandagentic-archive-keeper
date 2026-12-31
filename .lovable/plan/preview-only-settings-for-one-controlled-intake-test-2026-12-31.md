# Preview-only settings for one controlled intake test

Nothing in this plan is done yet: no code, settings, deploy or publish until you approve.

## What is unavailable right now

- **Publishable key and Turnstile site key**: not in any current project file. `.env` and `.env.development` were removed in the "Adopt AI-native SDLC structure" sync and are now ignored. Old copies exist only in earlier saved versions; I can't confirm they are still current, and I won't reuse them.
- **Preview-only public build settings**: Lovable has no separate preview and published values for `VITE_` settings. A `VITE_` value is baked into both, so it cannot be preview-only.
- **Exact allowed preview hostname**: Turnstile's allowed hostnames and the receiver's allowlist live in Cloudflare and Supabase, which I can't see. The retry harness currently accepts two hosts; I don't know which one the handler accepts.
- **Supabase preview branch receiver URL**: this project has no connection to that Supabase project. I can't read the setting's name, its current n8n value, or change it.
- **Available**: the preview intake address is already in the retry harness source (an address, not a key), and stored project settings currently hold only `OPENAI_API_KEY` plus two managed entries.

## Approach

Use stored project settings (Project Settings → Secrets). The preview reads a new or changed value immediately; the published site only receives values at the next publish. Keys stay out of source and out of chat.

Settings, all preview-test only:

| Name | Who enters it | How |
|---|---|---|
| `INTAKE_PREVIEW_PUBLISHABLE_KEY` | You | Secure form I open |
| `INTAKE_PREVIEW_TURNSTILE_SITE_KEY` | You | Secure form I open |
| `INTAKE_PREVIEW_HOST` | You | Secure form; the one exact hostname the handler and Turnstile allow |
| `INTAKE_PREVIEW_ENABLED` | Me, value `true` | Created last, as the on/off switch |

These two keys are shown to the browser on the preview by design; they are public values, kept out of the repository only.

Small code change so the Contact page can read them:

1. A server-side reader returns the preview configuration only when the switch is `true`, all values are present, and the request's hostname exactly equals `INTAKE_PREVIEW_HOST`. Otherwise it returns nothing.
2. The Contact page uses that configuration when present, and re-checks the browser's hostname against the same exact value. In every other case it behaves as today: blank settings, form off, existing notice.
3. No change to fields, wording, layout, the email link, the retry harness, or `.env` files. Nothing published.

Production stays off three ways: the code isn't published, the settings aren't on the published site until a publish, and the hostname check rejects `pandagentic.ai`, `www.pandagentic.ai` and `pandagentic-archive-keeper.lovable.app`.

## Test sequence

1. **You, in Supabase (preview branch only)**: copy the current n8n receiver URL somewhere safe, then point the receiver setting at the synthetic receiver. Confirm production is untouched.
2. **Me**: build the code change with the switch absent; run checks (below). Form still off.
3. **You**: enter the two keys and the hostname in the secure forms.
4. **Me**: create `INTAKE_PREVIEW_ENABLED=true`; confirm the form is enabled on the allowed hostname and off elsewhere, without sending anything.
5. **You**: open `/contact` on the allowed hostname, use fabricated details with an `@example.invalid` address, complete the challenge, send once. Expected: "Your request was received."
6. **Me, immediately after**: delete `INTAKE_PREVIEW_ENABLED`. The preview form returns to "not available" with no publish.
7. **You, in Supabase**: restore the n8n receiver URL on the preview branch and confirm it.
8. **Me**: delete the other three settings so a later publish carries none of them.

Order matters: the receiver is switched before the form is enabled, and the form is disabled before the receiver is restored, so the form is never live against n8n.

## Checks

- Tests for the gate: on only with switch `true`, all values present and exact hostname; off for missing values, look-alike hosts and the three public hosts.
- Browser check with the intake address and Cloudflare blocked, so nothing is sent.
- Confirm which hostname the server actually sees behind the preview address; if it differs from the browser's, I stop and report instead of loosening the match.
- `scripts/check.sh` and the build result.

## Technical details

- `src/lib/preview-intake.functions.ts`: `createServerFn` reading `process.env` inside the handler and comparing `new URL(request.url).hostname` to `INTAKE_PREVIEW_HOST`; returns `{ url, key, siteKey }` or `null`. URL reuses `previewIntakeUrl`.
- `src/routes/contact.tsx`: loader calls it; `config` becomes the loader result when present, else `intakeConfig(import.meta.env)`. Client hostname re-check runs after mount to avoid a hydration mismatch.
- Test under `src/test/`; entries in `docs/changes/<branch>/` and `docs/spec.md`. No new dependencies; `.env.example` unchanged.
- Marked temporary with a removal note; removal is a follow-up after the test.

## Open points only you can confirm

- Which exact preview hostname is allowed (`id-preview--d5965623-a88c-4688-bf34-431959c88df5.lovable.app` or `d5965623-a88c-4688-bf34-431959c88df5.lovableproject.com`).
- The name of the receiver URL setting on the Supabase preview branch, and that the synthetic receiver is in place before step 4.

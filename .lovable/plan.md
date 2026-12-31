# Preview-only switch for one controlled intake test

## What I found

- The preview Contact form is off because the project no longer has any environment files. `.env` and `.env.development` were removed in the "Adopt AI-native SDLC structure" sync, `.gitignore` now excludes `.env` and `.env.*`, and the project rules say those files are managed by you, not by me.
- So the preview configuration is **not available in the current project files**. The preview intake address is still in the code (the temporary retry harness). The publishable key and Turnstile site key are not in any current file; they exist only in earlier saved versions of this project (commits `e477342` and `ebc2a35`). They are public browser values, so nobody needs to paste anything into chat.
- I can't confirm from here that those earlier values still match the Supabase preview branch, or that Turnstile and the receiver accept the preview address. Those settings live outside this project.
- An environment file is the wrong tool for "preview only": the preview and the published site can be built the same way, so a file setting can't reliably tell them apart, and an ignored file would not be saved with the project.

## Proposed change (smallest reliable option)

Enable the form by web address instead of by environment file.

1. Add one small temporary file holding a single on/off switch, the existing preview intake address, and the two public values recovered from the earlier saved version.
2. On the Contact page, use that preview configuration only when the switch is on **and** the page is open on one of the two exact preview addresses already approved for the retry harness:
   - `id-preview--d5965623-a88c-4688-bf34-431959c88df5.lovable.app`
   - `d5965623-a88c-4688-bf34-431959c88df5.lovableproject.com`
3. Everywhere else, including `pandagentic.ai`, `www.pandagentic.ai` and `pandagentic-archive-keeper.lovable.app`, the page keeps its current behaviour: no environment values, so the form stays off with the existing notice.
4. No change to form fields, wording, layout, the email link, Supabase, Cloudflare, n8n, secrets or environment files. Nothing is published.

## Running the one request

- Open `/contact` on the preview address, fill it with fabricated details and an `@example.invalid` address, complete the challenge, and send once.
- Expected: "Your request was received." Anything else is reported as shown, with no automatic retry beyond the form's existing retry button.
- You send the request; I will not submit it during checks.

## Switching it back off

- Set the single switch to off in the temporary file (one-line change), or undo the whole commit. Either returns the preview form to "not available".
- Removing the temporary file later is noted in a comment beside it, alongside the existing harness removal note.

## Checks before handing over

- Tests for the gate: on only for the two exact addresses with the switch on; off for the published and custom addresses, look-alike addresses, and whenever the switch is off.
- Browser check with the intake address and Cloudflare blocked: form enabled on the two preview addresses, disabled with the notice on the three public addresses.
- `scripts/check.sh`, and the build result.

## Technical details

- New `src/lib/preview-intake.ts` (marked temporary): `previewIntakeTestEnabled` constant, public key and site key, and `previewIntakeConfig(hostname)` reusing `allowedHost` and `previewIntakeUrl` from `src/lib/intake-retry-preview.ts`; returns `null` unless the switch is on and the hostname matches exactly.
- `src/routes/contact.tsx`: one change where `config` is built. The hostname is read after mount so server and first client render both stay disabled (no hydration mismatch), then the preview config replaces the env-derived one.
- New test in `src/test/`; a short entry in `docs/changes/<branch>/` and `docs/spec.md` per project rules. No new dependencies.
- Risk: the repository's Gitleaks check may flag the publishable key in a source file. The same values were in earlier commits, but I have not confirmed how the check treats them.

## Open points that only you can confirm

- The earlier publishable key and Turnstile site key still belong to the preview branch.
- Turnstile's allowed hostnames and the receiver's allowed origins include the preview address you will use.

## Optional ideas

- While the preview switch is on, refuse any email that does not end in `@example.invalid` before sending, and show a one-line "preview test" notice.

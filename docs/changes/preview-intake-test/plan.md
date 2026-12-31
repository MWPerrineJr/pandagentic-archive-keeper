# Plan: preview-only intake switch for one controlled test

Branch: `main` (Lovable project) · From: intent.md and spec.md (2026-12-31) · Approved by: Michael Perrine on 2026-12-31

## Files that change

- `src/lib/preview-intake.ts` (new, temporary): fail-closed resolver and the
  pinned hostname.
- `src/lib/preview-intake.functions.ts` (new, temporary): server function that
  reads the three project settings and the request hostname.
- `src/routes/contact.tsx`: after mount, on the approved hostname only, asks
  the server function and uses its result in place of the build-time config.
- `src/test/preview-intake.test.ts` (new): gate proof.
- `docs/spec.md`: temporary fallback note.

## Order of work

### Phase 1: Gate with the switch absent — done

1. Add resolver, server function, Contact wiring, and tests.

### Phase 2: Controlled test — to do

1. Maintainer sets `QUALIFICATION_WEBSITE_RECEIVER_URL` on the Supabase preview
   branch to the synthetic receiver.
2. Maintainer enters the two public keys through the secure settings form.
3. Create `INTAKE_PREVIEW_ENABLED=true`; confirm the form state without sending.
4. Maintainer sends one `@example.invalid` request from the approved hostname.
5. Delete `INTAKE_PREVIEW_ENABLED` immediately after the accepted request.
6. Maintainer restores the n8n preview URL; delete the remaining two settings.

## Work packages

| ID  | Owns (files) | Depends on | Size | Skill |
| --- | ------------ | ---------- | ---- | ----- |

## Risks

- The server may see a different hostname than the browser behind the preview
  proxy. The gate then stays off and logs the hostname it saw; the match is not
  loosened.
- A later publish would carry any remaining settings. The hostname gate keeps
  public hosts off, and the settings are deleted after the test.

## Alternatives considered and rejected

- Tracked or ignored `.env` files: rejected because `VITE_` values are not
  preview-only and ignored files are maintainer-managed.
- Keys in a source file behind a hostname check: rejected by the maintainer.
- New dependencies and why: none.

## Proof

| Success criterion              | Proved by                                                 |
| ------------------------------ | --------------------------------------------------------- |
| 1. `scripts/check.sh` passes   | `scripts/check.sh`                                        |
| 2. Gate conditions             | `src/test/preview-intake.test.ts`                         |
| 3. Contact unchanged elsewhere | Browser check with intake and Cloudflare requests blocked |

## Deviations log

| Date       | What changed from the plan                                   | Why                                            |
| ---------- | ------------------------------------------------------------ | ---------------------------------------------- |
| 2026-12-31 | Hostname pinned in source; no `INTAKE_PREVIEW_HOST` setting  | Maintainer named the single allowed hostname   |
| 2026-12-31 | Contact reads the setting after mount instead of in a loader | Keeps server-rendered Contact output unchanged |

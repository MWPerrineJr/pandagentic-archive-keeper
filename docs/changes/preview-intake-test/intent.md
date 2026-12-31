# Intent: preview-only intake switch for one controlled test

Branch: `main` (Lovable project) · Author: Michael Perrine · Date: 2026-12-31 · Status: accepted
Source: maintainer request

## Problem

The preview Contact form is disabled because the project holds no intake
configuration, so one controlled qualification intake request cannot be sent
from the preview.

## Proposed outcome

On the one approved preview hostname, Contact can be switched on from
preview-only project settings, used for one synthetic request, and switched off
again without a publish. Every other hostname behaves as before.

## Affected users and systems

Maintainer only. Contact page in the Lovable preview; the Supabase preview
branch intake function, pointed at the synthetic receiver for the test.

## Constraints

- Keys stay out of source, chat, and `.env` files.
- Exact hostname match only:
  `id-preview--d5965623-a88c-4688-bf34-431959c88df5.lovable.app`.
- No publish, no production change, no request to n8n.
- No new dependencies.

## Not in this change

- Supabase, Cloudflare, or n8n configuration.
- The retry harness, form fields, copy, or layout.
- Removing the temporary code (follow-up after the test).

## Success criteria

1. `scripts/check.sh` passes.
2. The gate is on only with the switch `true`, both keys set, and the exact
   hostname.
3. Contact is unchanged on every other hostname and with any setting missing.

## Open questions

- None.

## Decisions

- Project settings instead of `VITE_` values: `VITE_` values are built into
  both preview and published output and cannot be preview-only.
- The hostname is pinned in source rather than stored as a setting, because the
  maintainer named the single allowed hostname.

---
name: security-review
description: "Read-only security and privacy review for secrets, user input, authorization, external services, and untrusted content. Use for every security pass."
---

# Security review

Review the diff and relevant surrounding code. Never open `.env*` files.

Check that:

- Secrets do not appear in source, client bundles, logs, fixtures, or committed
  output. Environment variable names are documented in `.env.example`.
- User input is validated at the boundary and cannot bypass server-side
  authorization.
- External requests have bounded failure behaviour and do not expose sensitive
  details in errors.
- Untrusted text is treated as data when it reaches prompts, queries, shell
  commands, or decisions.
- Changes to `.claude/hooks/`, `.claude/settings.json`, or CI do not weaken a
  guard without an agreed reason.

A confirmed secret exposure, authorization bypass, or untrusted-input path that
can trigger a privileged action is Important. Customer-facing, authentication,
or sensitive-data changes need an independent second review.

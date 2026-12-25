# Coding standards

## What good looks like

- Use clear names and keep changes focused on the agreed behaviour.
- Prefer the simplest implementation that fits the app's current needs.
- Keep components and functions readable, with one clear responsibility.
- Explain non-obvious decisions in comments; let code explain the mechanics.
- Validate user supplied and external input at the boundary.
- Handle errors with a useful user outcome or an actionable report.
- Test observable behaviour and meaningful edge cases.
- Keep authentication, authorization, and secrets on the server side.
- Follow the surrounding TypeScript, React, and TanStack conventions.

## What I won't accept

- Dead or commented-out code.
- Weakened checks, disabled rules, or skipped tests without an agreed reason.
- New dependencies without a concrete need recorded in the plan.
- Secrets in source, logs, client bundles, or committed environment files.
- Unvalidated user input reaching a privileged operation.

## TypeScript and React

- Keep strict TypeScript checks passing; don't silence errors with `any`,
  `@ts-ignore`, or `@ts-expect-error` without an agreed reason.
- Use existing UI components and dependencies when they fit.
- Keep route-specific rendering in `src/routes/`, reusable UI in
  `src/components/`, and shared logic in `src/lib/` or `src/hooks/`.
- Format with Prettier and lint with ESLint.
- Write tests with the built-in `node:test` API and run them through Bun.

## When a change departs

Explain why in the change plan or review. Add a code comment only when the
reason needs to stay with the code.

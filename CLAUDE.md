# Pandagentic

Portfolio and product site for Pandagentic, presenting AI consulting services,
projects, and contact options.

Project rules: @AGENTS.md

## Where to find things

1. `docs/spec.md` is the current product and behaviour authority.
2. `docs/changes/<branch>/` holds the active change's intent and implementation
   plan. Older folders are history.
3. `docs/STATUS.md` explains how to run the app and its current state.
4. `STANDARDS.md`, `REVIEW.md`, and `IMPROVE.md` govern code quality, review,
   and the post-change harness improvement loop.
5. `ai-native/playbook/` and `ai-native/PROMPTS.md` describe the six-stage
   workflow. Use the stage document for the work in progress.

## Commands

- Install: `bun install --frozen-lockfile --no-env-file`
- Develop: `bun run dev`
- Full verification: `scripts/check.sh`
- Formatting: `bun run format:check` / `bun run format`
- Lint: `bun run lint`
- Types: `bun run typecheck`
- Unit tests: `bun run test`
- Production build: `bun run build`
- Team plan and retro tools: `uv run python scripts/orchestrate.py --plan-only`;
  `uv run python scripts/improve_report.py`

## Working on a change

- Start each change with `docs/changes/_template/intent.md` and `plan.md` copied
  into `docs/changes/<branch>/`.
- Update `docs/spec.md` during Design when behaviour changes; keep it aligned
  with the implementation.
- Map each success criterion to proof in `plan.md`, and update that plan when
  implementation departs from it.
- Run `scripts/check.sh` and report its output before calling work done.
- Do not read or edit `.env*`; the person manages those files. Update
  `.env.example` when documented configuration changes.
- Leave commits, pushes, merges, and publishing to the person unless explicitly
  asked. Never rewrite published history.

## App conventions

- This is a TypeScript, React, TanStack Start, and Vite app. Use Bun for the
  package scripts and lockfile already in the repo.
- Keep shared UI in `src/components/`, route UI in `src/routes/`, and reusable
  behaviour in `src/lib/` or `src/hooks/`.
- Keep tests beside the code or under `src/test/`; use `node:test` assertions
  through Bun's test runner.
- Validate user input at boundaries. Keep secrets and privileged operations out
  of client code.
- Do not add dependencies without explaining the need in the change plan.

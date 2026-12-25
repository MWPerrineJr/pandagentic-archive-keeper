# Plan: adopt the AI-native SDLC

## Files that change

- Root project guidance: `CLAUDE.md`, `STANDARDS.md`, `REVIEW.md`, `README.md`.
- Harness: `package.json`, `scripts/check.sh`, `.pre-commit-config.yaml`,
  `.github/workflows/ci.yml`, `.claude/settings.json`, `.gitignore`,
  `.prettierignore`.
- Project records: `docs/spec.md`, `docs/STATUS.md`, `ai-native/CHECKLIST.md`,
  this change folder.
- Stack-appropriate agent guidance under `.claude/agents/`.

## Order of work

1. Replace Python-first root guidance with app-specific TypeScript/Bun guidance.
2. Make package scripts and the unified check command execute the app's
   existing deterministic checks.
3. Align CI, pre-commit, and Claude settings with those commands.
4. Fill the living spec, status, and checklist; record this intent and plan.
5. Remove unused Python/model scaffolding from the active app copy; preserve
   the source template.

## Risks

- Bun's built-in test runner must support the existing `node:test` tests.
- Gitleaks may report tracked environment files; their contents must not be
  inspected here.
- Local environment files must stay out of Git while remaining available to
  the maintainer.

## Proof

- `bun run format:check` proves formatting.
- `bun run lint` proves ESLint checks.
- `bun run typecheck` proves TypeScript checks.
- `bun run test` proves existing unit tests.
- `bun run build` proves production compilation.
- `scripts/check.sh` proves the checks run together, including Gitleaks.
- Inspect `git status --short` and the active project tree for the intended
  layout. Do not read environment file contents.

## Deviations

- Initial Git writes were blocked by the workspace sandbox. Elevated access
  created the approved branch and removed `.env` and `.env.development` from the
  index; their local files remain in place.
- Removed the approved copied Python/modeling scaffolding; the reusable source
  remains in `ai-native-template/`.

## Verification result

- `bash -n scripts/check.sh .claude/hooks/*.sh`: passed.
- JSON parsing for `package.json` and `.claude/settings.json`: passed.
- `bun install --frozen-lockfile --no-env-file`: passed.
- `scripts/check.sh`: passed all seven checks, including formatting, lint,
  TypeScript, 13 unit tests, production build, and redacted Gitleaks scans.
- ESLint reports six existing fast-refresh warnings and no errors.
- `git diff --check`: passed. Local `.env` and `.env.development` copies remain
  in place and are no longer tracked.

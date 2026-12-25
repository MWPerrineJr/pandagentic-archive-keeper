# Status

The repository is a React, TanStack Start, and Vite site. The AI-native workflow
is in place; `scripts/check.sh` is the required verification entry point.

## Install

Install Bun and gitleaks, then run:

```bash
bun install --frozen-lockfile --no-env-file
```

## Run

```bash
bun run dev
scripts/check.sh
```

The app's local configuration variable names are listed in `.env.example`.
Keep actual environment files local and do not add them to commits.

## Done

| Change | Merged | What it added |
| ------ | ------ | ------------- |
|        |        |               |

## In progress

The `adopt-ai-native-sdlc` branch has the adapted structure and passes the full
check command. Thirteen unit tests pass; lint reports six existing fast-refresh
warnings and no errors. `.env` and `.env.development` are untracked while their
local copies remain in place. Pre-commit installation and CI have not yet been
verified.

## Ideas for later

- Add browser tests for the main visitor journeys.

## Seen once

- None yet.

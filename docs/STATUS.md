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

The `rebuild-site-chatbot` branch now has a first-party OpenAI chatbot, a
source-linked profile reference, and an email handoff. Configure
`OPENAI_API_KEY` as a server-side production secret before live answers work.
The `adopt-ai-native-sdlc` branch previously passed the full check command; its
six fast-refresh lint warnings were pre-existing. Local environment files stay
untracked.

## Ideas for later

- Add browser tests for the main visitor journeys.

## Seen once

- None yet.

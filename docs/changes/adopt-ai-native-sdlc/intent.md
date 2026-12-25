# Intent: adopt the AI-native SDLC

## Problem

The repository contains the AI-native template and a partially copied default
setup, but the app is TypeScript/Bun. Python and model-oriented guidance do not
match the actual product and make the expected workflow unclear.

## Outcome

The app repository follows the template's six-stage change workflow, uses the
TypeScript/Bun conventions, and has one verification command that runs checks
this project actually provides.

## Constraints

- Preserve the existing React, TanStack Start, Vite, and Bun setup.
- Keep `ai-native-template/` as the reusable source kit.
- Do not inspect, display, or edit `.env*` contents; preserve the local files.
- Do not push, publish, merge, or rewrite history.

## Not in this change

- Add browser automation or new runtime dependencies.
- Change product behaviour or the site's visual design.
- Deploy or publish the app.

## Success criteria

1. Root guidance, spec, status, and checklist describe this app and the
   six-stage workflow.
2. Python/data science scaffolding not used by the app is removed from the active
   project tree while the source template remains intact.
3. TypeScript/Bun checks cover formatting, lint, types, unit tests, build, and
   secret scanning.
4. `scripts/check.sh` completes successfully, or its exact blockers are
   documented.
5. No environment file is read or modified.

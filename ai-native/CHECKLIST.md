# Project checklist: Pandagentic

The stage gates live in `ai-native/playbook/`; prompts are in
`ai-native/PROMPTS.md`.

Started: 2026-12-25 · Owner: project maintainer · Source of truth for tickets: repo

## Part 1: Project setup

### Setup and harness

- [x] AI-native template structure adapted for the TypeScript/Bun application
- [x] `CLAUDE.md`, `STANDARDS.md`, `REVIEW.md`, spec, and status tailored
- [x] Change intent and plan templates available in `docs/changes/_template/`
- [x] One check command runs the app's current deterministic checks
- [x] Run and review the complete check output (all checks passed; lint has six warnings)
- [ ] Install and verify pre-commit hooks locally
- [ ] Verify CI on a branch or pull request
- [x] Remove local environment files from Git tracking; preserve local copies

## Part 2: Per change

Copy `docs/changes/_template/` to `docs/changes/<branch>/` and follow the six
stages in `ai-native/playbook/`.

### Change: <branch>

- [ ] Stage 1: agree intent and numbered success criteria
- [ ] Stage 2: update the spec and record design decisions
- [ ] Stage 3: write and question the plan, then build
- [ ] Stage 4: run checks and map proof to every criterion
- [ ] Stage 5: review, improve the harness, and prepare the merge
- [ ] Stage 6: maintain status and feed lessons into future work

## Decisions log

| Date       | Decision                              | Why                                   | Artifact / commit |
| ---------- | ------------------------------------- | ------------------------------------- | ----------------- |
| 2026-12-25 | Use the TypeScript/Bun template stack | Matches the app and existing lockfile | SDLC adoption     |

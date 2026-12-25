# Plan: <short name>

Branch: `<branch>` · From: intent.md and spec.md (<commit SHA or date>) · Approved by: <name> on <YYYY-MM-DD>

## Files that change

- `src/routes/<route>.tsx`: <behaviour>
- `src/lib/<module>.ts`: <shared logic>
- `src/<path>/<test>.test.ts`: <proof>
- `docs/spec.md`: <sections updated>
- <…>

## Order of work

<Phases. Each ends with something that runs and is tested. Shared foundations
first, riskiest step early. Mark a phase Done only when it exists in the branch.>

### Phase 1: <name> — to do

1. <step>

### Phase 2: <name> — to do

1. <step>

## Work packages

<!-- Optional. Leave empty for a solo build. Package sizing is computed by
`uv run python scripts/orchestrate.py --plan-only`. Each package owns distinct
files; shared files go in a prepare package. Builders always load `test-first`
and `stay-in-owned-paths`. -->

| ID  | Owns (files) | Depends on | Size | Skill |
| --- | ------------ | ---------- | ---- | ----- |

## Risks

- <what could break and how it will be checked>

## Alternatives considered and rejected

- <approach>: rejected because <reason>
- New dependencies and why: <none | package: why it is needed>

## Proof

| Success criterion            | Proved by                  |
| ---------------------------- | -------------------------- |
| 1. `scripts/check.sh` passes | `scripts/check.sh`         |
| 2. <behaviour>               | `<test file>::<test name>` |
| 3. <visual criterion>        | Manual browser review      |

## Deviations log

| Date | What changed from the plan | Why |
| ---- | -------------------------- | --- |
|      |                            |     |

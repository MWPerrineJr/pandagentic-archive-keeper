# <Project name>

<One line: what this project does and for whom.>

Global rules: @~/short-cuts/AGENTS.md

## Where to find things

1. `docs/spec.md`: what this project is and does. Read it first. It's the
   authority: where another document disagrees, the spec wins. On a change
   branch it's updated first, and spec and code must match by the merge.
2. `docs/changes/<branch>/`: the change in progress (`intent.md` = why and what
   success looks like, `plan.md` = how). Read only the folder for
   `git branch --show-current`. Other folders are history: don't read them.
   No folder means no change in progress.

Also: `STANDARDS.md` (how code is written; never edit it, suggest changes),
`REVIEW.md` (the review policy), `IMPROVE.md` (follow it at Deploy, after the
review fixes and before the merge), `docs/STATUS.md` (how to run it, what's
done), `ai-native/PROMPTS.md` and `ai-native/playbook/` (the process, read only when asked).

## Commands

- Every check: `scripts/check.sh` → ends with `All checks passed.`
- Quick (no slow/e2e tests): `scripts/check.sh --quick`
- Setup: `uv sync` (R: `Rscript -e 'renv::restore()'`)
- Test: `uv run pytest -q` → healthy output ends with `N passed`
- Lint / format: `uv run ruff check .` / `uv run ruff format .`
- Model gate: `uv run python evals/check_thresholds.py` → `PASS` on every line
- R tests (if any): `Rscript -e 'testthat::test_dir("tests/testthat")'`
- Team plan: `uv run python scripts/orchestrate.py --plan-only` → `"mode": "solo"` or `"team"`
- Retro: `uv run python scripts/improve_report.py` (IMPROVE.md loop 2)

## Verifying your work

Run `scripts/check.sh` before reporting any task complete, and show the output.
If a test fails, fix the code, not the test. Never skip, delete or loosen a test,
lower a threshold, weaken a rule or add a disable comment without asking.

## Working on a change

- When a change alters what the project does, update `docs/spec.md` in the same change.
- Mark a plan step Done only when it exists in the branch; anything else is a to-do.
  Say where anything kept out of git lives.
- If the build departs from `plan.md`, update it (deviations log) in the same commit.
- Update `docs/STATUS.md` when a piece of work finishes, then fix what it made
  stale in `plan.md` and `STATUS.md` (to-do wording, counts, test totals).
- Leave the commits to the person unless asked.
- Multi-agent builds: `claude --agent orchestrator` (ai-native/playbook/08 §G). The team
  size comes from the script, never from judgment.

## Testing

- See each new test fail for the right reason before writing the code.
- Test every fallback the spec states, from each state it can start in.
- One clock and one seed per test; freeze the clock in screenshot comparisons.
- Tests never call real external services or models.
- Always run Python with `uv run`, never `python3`. Tell subagents too.

## Layout

- `data/raw/` immutable inputs (git-ignored, edit-protected by hook)
- `data/processed/` derived data, reproducible from code
- `src/<pkg>/` reusable code; `notebooks/` exploration only, numbered `NN_topic`
- `reports/` metrics.json, figures, model cards
- `evals/` thresholds and eval cases; `monitoring/` drift bands
- `docs/` spec, STATUS, `changes/<branch>/`; `ai-native/lessons/` post-mortems; `scripts/` check.sh

## Conventions

- Fix random seeds; log package versions with every reported metric.
- Never fit anything (scalers, encoders, imputers) on data outside the training fold.
- Report metrics with uncertainty (CI or fold spread) and versus the baseline.
- Never read or edit `.env`; the person adds keys there. Update `.env.example` instead.
- <Project-specific convention>

## Things Claude gets wrong

<!-- Twice is a rule: when Claude repeats a mistake, add the correction here (IMPROVE.md).
Tag each rule so the retro can tell whether it works: (R<n>, added <branch>, <YYYY-MM-DD>). -->

- <e.g. uses a random split; this project needs a time-based split on `event_date` (R1, added <branch>, <YYYY-MM-DD>)>

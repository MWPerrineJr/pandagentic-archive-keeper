# Status

<One or two lines: where the project stands. Which changes are merged, whether
scripts/check.sh passes, test and coverage totals.>

## Install

Once per machine: uv, gitleaks (`brew install gitleaks`), pre-commit
(`uv tool install pre-commit`).
<If R is used: R and renv. If there are browser tests: Google Chrome.>

Then, in this folder:

```bash
uv sync
pre-commit install
```

## Run

```bash
<command>               # what it starts, and where (URL / output folder)
scripts/check.sh        # every check, then every test; fails if anything fails
scripts/check.sh --quick  # the same without tests marked slow or e2e
uv run ruff format .    # fix the formatting
```

<Settings it needs in .env, by name only (values never go here). How to reset
local data. How to run against the production database engine.>

## Done

| Change   | Merged       | What it added |
| -------- | ------------ | ------------- |
| <branch> | <YYYY-MM-DD> | <one line>    |

## In progress

<The current branch and its stage, or "Nothing in progress".>

## Ideas for later

<!-- One line each, from using the project. Each is a candidate intent. -->

- <idea>

## Seen once

<!-- Mistakes that have happened once (IMPROVE.md step 3). The second time, they
become a rule or a check and come off this list. -->

- <change>: <the lesson in one line>

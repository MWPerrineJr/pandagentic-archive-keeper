# Tools: install, configure, verify

Everything `scripts/check.sh`, the hooks and CI rely on. Do Part 1 once per
machine and Part 2 once per project. Then Part 4 proves it all works.

## 1. Once per machine

| Tool                       | What it's for                                         | Install (Mac)                                                                     | Check                  |
| -------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------- |
| uv                         | Python, environments and dependencies                 | `curl -LsSf https://astral.sh/uv/install.sh \| sh`                                | `uv --version`         |
| gitleaks                   | Finds secrets in files and git history                | `brew install gitleaks`                                                           | `gitleaks version`     |
| pre-commit                 | Runs format, lint, types and gitleaks on every commit | `uv tool install pre-commit`                                                      | `pre-commit --version` |
| Git                        | Version control                                       | `xcode-select --install`                                                          | `git --version`        |
| gh (GitHub CLI)            | Opens and merges pull requests                        | `brew install gh`, then `gh auth login`                                           | `gh auth status`       |
| R + renv, styler, testthat | R work only                                           | `brew install --cask r`, then `install.packages(c("renv", "styler", "testthat"))` | `Rscript --version`    |
| Google Chrome              | Browser and screenshot tests only                     | chrome.google.com                                                                 | —                      |

Windows: `winget install --id Gitleaks.Gitleaks`, uv from its PowerShell installer
(`powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`).

Open a new terminal after installing so it finds the tools.

## 2. Once per project

From the project folder, after `install.sh`:

```bash
uv sync                                      # creates .venv from pyproject.toml / uv.lock
uv add --dev ruff ty pytest pytest-cov       # the tools check.sh runs
pre-commit install                           # the git hook
chmod +x scripts/check.sh .claude/hooks/*.sh # make the scripts runnable
```

Add more dev tools only when the project needs them, for example
`uv add --dev pandera` (data contracts), `pyyaml` (the model gate) or
`pytest-playwright` (browser tests).

## 3. pyproject.toml settings

Paste this in and adjust. `check.sh` passes its own complexity limit and coverage
floor, but these keep your editor, pre-commit and plain `uv run pytest` in step.

```toml
[tool.pytest.ini_options]
pythonpath = ["src"]
testpaths = ["tests"]
addopts = "--strict-markers"
markers = [
  "slow: long-running tests, left out by scripts/check.sh --quick",
  "e2e: end-to-end or browser tests, left out by scripts/check.sh --quick",
]

[tool.coverage.run]
source = ["src"]
branch = true

[tool.ruff]
line-length = 88
target-version = "py312"
# extend-exclude = ["notebooks"]   # uncomment if notebooks shouldn't be linted

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP", "C901"]

[tool.ruff.lint.mccabe]
max-complexity = 15
```

`ty` finds the project's `.venv` on its own when you run it with `uv run`. If it
can't resolve imports, point it at the environment:

```toml
[tool.ty.environment]
python = ".venv"
```

Mark tests so the quick check can skip them:

```python
import pytest

@pytest.mark.slow
def test_full_training_run(): ...
```

## 4. Verify it works

Run each, in order. Each line shows what healthy looks like.

```bash
uv run ruff format --check .   # "N files already formatted"
uv run ruff check .            # "All checks passed!"
uv run ty check                # "All checks passed!"
uv run pytest -q               # "N passed"
gitleaks dir . --no-banner     # "no leaks found"
pre-commit run --all-files     # every hook "Passed"
scripts/check.sh               # every line PASS or SKIP, then "All checks passed."
```

Then the make-it-fail test in `ai-native/playbook/01-SETUP-AND-HARNESS.md` §7, which
proves the secret scan stops a fake key at commit and in CI.

## 5. When something trips

| Symptom                                                                              | Cause                                                      | Fix                                                                                                                                             |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Secrets: gitleaks is not installed`                                                 | gitleaks isn't on the PATH                                 | Part 1, then open a new terminal                                                                                                                |
| gitleaks flags something that isn't a secret (test fixture, sample hash)             | A false positive                                           | Add `# gitleaks:allow` on that line, or the path to `.gitleaks.toml` if the file is git-ignored. Never commit with `--no-verify` to get past it |
| gitleaks flags your real `.env`                                                      | `.env` is missing from `.gitignore`                        | Add it (install.sh does), and if it was ever committed, rotate the keys: they're in the history                                                 |
| `Required test coverage of 80% not reached` on a project with code in another folder | Coverage measures `src/` by default                        | `COV_PKG=<folder> scripts/check.sh`, or set it in `.envrc`                                                                                      |
| `no tests ran` / exit code 5                                                         | No tests yet, or the quick run's markers excluded them all | Write the first test; the check is meant to fail until one exists                                                                               |
| `ty` reports unresolved imports                                                      | It's not using the project's environment                   | Run it through `uv run`, or add `[tool.ty.environment]` (Part 3)                                                                                |
| `'slow' not found in markers`                                                        | `--strict-markers` with an unregistered marker             | Add it to `markers` in Part 3                                                                                                                   |
| pre-commit says `uv: command not found`                                              | The `ty` hook runs `uv` from your shell's PATH             | Make sure uv is on the PATH in the terminal you commit from                                                                                     |
| The Stop hook sends a failure back on day one                                        | `check.sh --quick` can't pass until Part 2 is done         | Finish Part 2; it sends a failure back only once per turn                                                                                       |
| `Permission denied: scripts/check.sh`                                                | The script isn't executable                                | `chmod +x scripts/check.sh .claude/hooks/*.sh`                                                                                                  |

Don't fix a failing check by weakening it: no lowered floor, disabled rule or
skipped test without deciding it yourself and recording why.

## 6. What CI installs for you

`.github/workflows/ci.yml` installs gitleaks (pinned, checksum-verified) and uv
on GitHub's Linux runner, runs `uv sync --locked`, then `scripts/check.sh`. It
needs no secrets. So commit `uv.lock`, and make sure every dev tool is in
`pyproject.toml` (`uv add --dev`), not just installed on your machine. R needs
the two commented-out steps in the workflow switched on.

pre-commit, the Stop hook and Chrome are local only.

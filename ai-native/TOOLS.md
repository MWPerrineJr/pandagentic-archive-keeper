# Tools: install, configure, verify (TypeScript + Bun app)

## Once per machine

| Tool       | What it is for                                           | Install                      | Check                  |
| ---------- | -------------------------------------------------------- | ---------------------------- | ---------------------- |
| Bun        | Installs packages and runs app scripts                   | Follow bun.sh/install        | `bun --version`        |
| Gitleaks   | Scans repository changes for secrets                     | `brew install gitleaks`      | `gitleaks version`     |
| pre-commit | Runs formatting, lint, and secret checks at commit       | `uv tool install pre-commit` | `pre-commit --version` |
| uv         | Optional Python tools for agent orchestration and retros | Follow docs.astral.sh/uv     | `uv --version`         |
| Python 3   | Small JSON parsing in shell hooks and optional tools     | macOS system or python.org   | `python3 --version`    |

## Once per project

```bash
bun install --frozen-lockfile --no-env-file
pre-commit install
scripts/check.sh
```

The current app has no database or browser test stack. The check command runs
formatting, lint, TypeScript, unit tests, production build, and Gitleaks.

## What to run

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
scripts/check.sh
```

## CI

`.github/workflows/ci.yml` installs Bun dependencies and runs the same check
command. The workflow also runs Gitleaks. Do not push while tracked environment
files need a maintainer decision.

## When a check trips

- Missing package commands: run `bun install --frozen-lockfile` after the
  maintainer approves dependency downloads.
- Formatting: run `bun run format`, then rerun the check.
- Secret finding: do not print or inspect environment file contents; report the
  redacted finding and ask the maintainer to handle the file and rotate any
  exposed credentials.

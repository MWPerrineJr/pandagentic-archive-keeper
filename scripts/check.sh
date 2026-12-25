#!/usr/bin/env bash
# Run the repository's deterministic TypeScript app checks.
set -uo pipefail

cd "$(dirname "$0")/.." || exit 1

if [ ! -d node_modules ]; then
  echo "Dependencies are missing. Run: bun install --frozen-lockfile" >&2
  exit 1
fi

results=()
failed=0

run() {
  local name="$1"
  shift
  echo "=== $name: $*"
  if "$@"; then
    results+=("PASS  $name")
  else
    results+=("FAIL  $name")
    failed=1
  fi
  echo
}

run "Formatting" bun run format:check
run "Lint" bun run lint
run "Types" bun run typecheck
run "Unit tests" bun run test
run "Production build" bun run build

if command -v gitleaks >/dev/null 2>&1; then
  if git rev-parse --git-dir >/dev/null 2>&1; then
    run "Secrets (history)" gitleaks git --log-opts="--all" --no-banner --redact
    run "Secrets (uncommitted)" gitleaks git --pre-commit --no-banner --redact
  else
    echo "=== Secrets: skipped (not a git repo)"
    results+=("SKIP  Secrets (not a git repo)")
  fi
else
  echo "=== Secrets: gitleaks is not installed (brew install gitleaks)"
  results+=("FAIL  Secrets (gitleaks not installed)")
  failed=1
fi

echo "=== Summary"
printf '%s\n' "${results[@]}"
if [ "$failed" -ne 0 ]; then
  echo "FAILED: fix the checks above without weakening any rule."
  exit 1
fi
echo "All checks passed."

#!/usr/bin/env bash
# One command for every check. Runs them all, even after one fails, prints a
# summary and exits non-zero if any failed.
#
#   scripts/check.sh           every check, then every test
#   scripts/check.sh --quick   the same, without tests marked slow or e2e
#
# Needs: uv, gitleaks, and dev dependencies:  uv add --dev ruff ty pytest pytest-cov
# Settings (environment): COV_MIN (default 80), COV_PKG (default src),
#                         MAX_COMPLEXITY (default 15)
set -uo pipefail

cd "$(dirname "$0")/.." || exit 1

QUICK=0
[ "${1:-}" = "--quick" ] && QUICK=1
COV_MIN="${COV_MIN:-80}"
COV_PKG="${COV_PKG:-src}"
MAX_COMPLEXITY="${MAX_COMPLEXITY:-15}"

results=()
failed=0

run() {
  # run <name> <command...>
  local name="$1"; shift
  echo "=== $name: $*"
  if "$@"; then
    results+=("PASS  $name")
  else
    results+=("FAIL  $name")
    failed=1
  fi
  echo
}

skip() {
  echo "=== $1: skipped ($2)"
  echo
  results+=("SKIP  $1 ($2)")
}

run "Formatting" uv run ruff format --check .
run "Lint" uv run ruff check .
run "Complexity" uv run ruff check --select C901 --config "lint.mccabe.max-complexity = $MAX_COMPLEXITY" .
run "Types" uv run ty check

if ! command -v gitleaks >/dev/null 2>&1; then
  echo "=== Secrets: gitleaks is not installed (brew install gitleaks)"
  results+=("FAIL  Secrets (gitleaks not installed)"); failed=1; echo
else
  if git rev-parse --git-dir >/dev/null 2>&1; then
    run "Secrets (history)" gitleaks git --log-opts="--all" --no-banner --redact
  else
    skip "Secrets (history)" "not a git repo"
  fi
  run "Secrets (files)" gitleaks dir . --no-banner --redact
fi

if [ "$QUICK" -eq 1 ]; then
  # Coverage is judged on the full run only.
  pytest_args=(-q -m "not slow and not e2e")
else
  pytest_args=(-q --cov="$COV_PKG" --cov-report=term-missing:skip-covered --cov-fail-under="$COV_MIN")
fi
run "Tests (pytest)" uv run pytest "${pytest_args[@]}"

if [ -d tests/testthat ]; then
  if command -v Rscript >/dev/null 2>&1; then
    run "Tests (R)" Rscript -e 'res <- testthat::test_dir("tests/testthat", stop_on_failure = TRUE)'
  else
    skip "Tests (R)" "Rscript not found"
  fi
fi

if [ -f reports/metrics.json ] && [ -f evals/check_thresholds.py ]; then
  run "Model gate" uv run python evals/check_thresholds.py
else
  skip "Model gate" "no reports/metrics.json yet"
fi

echo "=== Summary"
printf '%s\n' "${results[@]}"
if [ "$failed" -ne 0 ]; then
  echo "FAILED: fix the checks above without weakening any rule."
  exit 1
fi
echo "All checks passed."

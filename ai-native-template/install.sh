#!/usr/bin/env bash
# Copy the AI-native project template into a project folder.
#
#   ~/short-cuts/templates/ai-native-project/install.sh [--stack <name>] <project-dir>
#
# Without --stack it installs the Python / R kit. With --stack ts-bun it uses the
# files in stacks/ts-bun/ in place of the base ones at the same path, and skips
# the base paths listed in stacks/ts-bun/EXCLUDE.
#
# Never overwrites a file that already exists in the project, so it is safe to
# re-run on an existing repo to pick up pieces you don't have yet.
set -euo pipefail

src="$(cd "$(dirname "$0")" && pwd)"
stack=""
if [ "${1:-}" = "--stack" ]; then
  stack="${2:?usage: install.sh [--stack <name>] <project-dir>}"; shift 2
fi
dest="${1:?usage: install.sh [--stack <name>] <project-dir>}"

overlay=""
if [ -n "$stack" ]; then
  overlay="$src/stacks/$stack"
  if [ ! -d "$overlay" ]; then
    echo "No stack named '$stack'. Available: $(ls "$src/stacks" | tr '\n' ' ')" >&2
    exit 1
  fi
fi

mkdir -p "$dest"
dest="$(cd "$dest" && pwd)"

excluded() {
  # excluded <template-relative path>: true if the stack's EXCLUDE lists it
  [ -n "$overlay" ] && [ -f "$overlay/EXCLUDE" ] || return 1
  local line
  while IFS= read -r line; do
    case "$line" in ''|'#'*) continue ;; esac
    case "$line" in
      */) [[ "$1" == "$line"* ]] && return 0 ;;
      *) [ "$1" = "$line" ] && return 0 ;;
    esac
  done < "$overlay/EXCLUDE"
  return 1
}

copied=0; skipped=0
place() {
  # place <source file> <template-relative path>
  local from="$1" rel="$2"
  # The template keeps Claude config in claude/ (visible, easy to browse);
  # projects need it in .claude/ where Claude Code looks for it.
  case "$rel" in claude/*) rel=".${rel}" ;; esac
  if [ -e "$dest/$rel" ]; then
    echo "skip   $rel (exists)"; skipped=$((skipped + 1))
  else
    mkdir -p "$(dirname "$dest/$rel")"
    cp -p "$from" "$dest/$rel"
    echo "add    $rel"; copied=$((copied + 1))
  fi
}

# Base files, each replaced by the stack's file at the same path if it has one.
while IFS= read -r -d '' f; do
  rel="${f#"$src"/}"
  case "$rel" in README.md|install.sh|stacks/*) continue ;; esac
  excluded "$rel" && continue
  if [ -n "$overlay" ] && [ -f "$overlay/$rel" ]; then
    place "$overlay/$rel" "$rel"
  else
    place "$f" "$rel"
  fi
done < <(find "$src" \( -name __pycache__ -o -name .pytest_cache -o -name .ruff_cache -o -name node_modules \) -prune \
           -o -type f ! -name '.DS_Store' -print0)

# Files only the stack has.
if [ -n "$overlay" ]; then
  while IFS= read -r -d '' f; do
    rel="${f#"$overlay"/}"
    [ "$rel" = "EXCLUDE" ] && continue
    [ -f "$src/$rel" ] && continue
    place "$f" "$rel"
  done < <(find "$overlay" \( -name __pycache__ -o -name .pytest_cache -o -name .ruff_cache -o -name node_modules \) -prune \
             -o -type f ! -name '.DS_Store' -print0)
fi

chmod +x "$dest"/.claude/hooks/*.sh "$dest"/scripts/check.sh 2>/dev/null || true

# Keep secrets, agent state and (for Python) data and caches out of git.
ignore=(".env" ".env.*" "!.env.example" ".claude/LOCK_TESTS" ".claude/settings.local.json" ".claude/worktrees/")
if [ -z "$stack" ]; then
  mkdir -p "$dest"/data/raw "$dest"/data/processed "$dest"/reports/figures "$dest"/notebooks
  ignore+=("data/raw/" "data/processed/" "monitoring/last_breach.json" ".venv/" ".coverage" "htmlcov/" ".pytest_cache/" ".ruff_cache/")
fi
gi="$dest/.gitignore"
touch "$gi"
for line in "${ignore[@]}"; do
  grep -qxF "$line" "$gi" || echo "$line" >> "$gi"
done

echo
echo "Done: $copied added, $skipped skipped${stack:+ (stack: $stack)}. Next:"
echo "  1. Install and check the tools: ai-native/TOOLS.md"
echo "  2. Fill CLAUDE.md and ai-native/CHECKLIST.md, rewrite STANDARDS.md in your words, then run scripts/check.sh --quick"
echo "  3. Start the first change:"
echo "       git checkout -b <branch> && cp -r docs/changes/_template docs/changes/<branch>"
echo "     then follow ai-native/playbook/02-STAGE-1-PLAN.md"

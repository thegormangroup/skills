#!/usr/bin/env bash
# Optional local guard. Install with:
#   ln -s ../../.agents/skills/docs/scripts/pre-commit.sh .git/hooks/pre-commit
#
# Fails only on structural errors, so it never blocks work in progress over a
# warning. Bypass in an emergency with: git commit --no-verify

set -u
ROOT="$(git rev-parse --show-toplevel)"
LINT="$ROOT/.agents/skills/docs/scripts/docs-lint.cjs"
[ -f "$LINT" ] || exit 0
command -v node >/dev/null 2>&1 || exit 0

(cd "$ROOT" && node "$LINT" --no-coverage)
if [ $? -ne 0 ]; then
  echo
  echo "Documentation lint failed. Fix the errors above, or commit with --no-verify."
  exit 1
fi

# Nudge, never block: code changed with no documentation touched.
CODE=$(git diff --cached --name-only | grep -Ev '^(docs/|\.agents/|.*\.md$)' | head -n1)
DOCS=$(git diff --cached --name-only | grep -E '^(docs/|\.agents/tasks/)' | head -n1)
if [ -n "$CODE" ] && [ -z "$DOCS" ]; then
  echo "Note: this commit changes code but no documentation."
  echo "If that is correct, carry on. If not, see the definition of done in AGENTS.md."
fi
exit 0

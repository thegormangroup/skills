#!/usr/bin/env bash
# sync.sh — install or update the docs system in this repository.
#
# Git is the registry. Tags are versions. There is no central package host and
# none is needed.
#
#   ./sync.sh                 update to the ref pinned in .agents/docs.lock
#   ./sync.sh --latest        move the pin to the newest tag, then update
#   ./sync.sh --ref v1.2.0    move the pin to a specific tag, then update
#   ./sync.sh --check         report whether an update is available, change nothing
#
# The whole skill directory is replaced, never merged. Nothing local may live
# inside it, so there is never a conflict to resolve. Local skills go in
# sibling directories under .agents/skills/.

set -euo pipefail

SKILL_DIR_NAME="docs"
LOCK_RELATIVE=".agents/${SKILL_DIR_NAME}.lock"

find_root() {
  local d
  d="$(pwd)"
  while [ "$d" != "/" ]; do
    [ -d "$d/.git" ] && { echo "$d"; return; }
    d="$(dirname "$d")"
  done
  echo "not inside a git repository" >&2
  exit 1
}

ROOT="$(find_root)"
LOCK="$ROOT/$LOCK_RELATIVE"
TARGET="$ROOT/.agents/skills/$SKILL_DIR_NAME"

# Re-exec from a temporary copy so the script can safely replace its own home.
if [ "${PROJECT_DOCS_SYNC_DETACHED:-}" != "1" ]; then
  TMPSELF="$(mktemp)"
  cp "$0" "$TMPSELF"
  chmod +x "$TMPSELF"
  PROJECT_DOCS_SYNC_DETACHED=1 exec "$TMPSELF" "$@"
fi

MODE="pinned"
WANT_REF=""
while [ $# -gt 0 ]; do
  case "$1" in
    --latest) MODE="latest" ;;
    --check)  MODE="check" ;;
    --ref)    shift; WANT_REF="${1:-}"; MODE="ref" ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

if [ ! -f "$LOCK" ]; then
  cat >&2 <<MSG
No lock file at $LOCK_RELATIVE

Create it with two lines, then run this script again:

  source=https://github.com/YOUR-ORG/docs.git
  ref=v1.0.0

MSG
  exit 1
fi

SOURCE="$(grep -E '^source=' "$LOCK" | head -n1 | cut -d= -f2-)"
PINNED="$(grep -E '^ref=' "$LOCK" | head -n1 | cut -d= -f2-)"
[ -n "$SOURCE" ] || { echo "lock file has no source=" >&2; exit 1; }
[ -n "$PINNED" ] || { echo "lock file has no ref=" >&2; exit 1; }

latest_tag() {
  git ls-remote --tags --refs --sort=-v:refname "$SOURCE" \
    | awk -F/ '{print $NF}' \
    | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' \
    | head -n1
}

case "$MODE" in
  latest) REF="$(latest_tag)"; [ -n "$REF" ] || { echo "no version tags found at $SOURCE" >&2; exit 1; } ;;
  ref)    REF="$WANT_REF" ;;
  check)
    NEWEST="$(latest_tag || true)"
    echo "pinned:  $PINNED"
    echo "newest:  ${NEWEST:-unknown}"
    if [ -n "$NEWEST" ] && [ "$NEWEST" != "$PINNED" ]; then
      echo "an update is available; run:"
      echo "  bash .agents/skills/docs/scripts/sync.sh --ref $NEWEST"
      exit 3
    fi
    echo "up to date"
    exit 0
    ;;
  *)      REF="$PINNED" ;;
esac

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "fetching $SOURCE at $REF"
git -c advice.detachedHead=false clone --depth 1 --branch "$REF" \
  --quiet "$SOURCE" "$WORK/src" 2>/dev/null \
  || git -c advice.detachedHead=false clone --branch "$REF" --quiet "$SOURCE" "$WORK/src"

SRC_SKILL="$WORK/src/skill"
[ -d "$SRC_SKILL" ] || { echo "source repository has no skill/ directory" >&2; exit 1; }
[ -f "$SRC_SKILL/SKILL.md" ] || { echo "source skill/ has no SKILL.md" >&2; exit 1; }

mkdir -p "$ROOT/.agents/skills"
rm -rf "$TARGET"
cp -R "$SRC_SKILL" "$TARGET"
chmod +x "$TARGET"/scripts/*.sh "$TARGET"/scripts/*.cjs 2>/dev/null || true

printf 'source=%s\nref=%s\n' "$SOURCE" "$REF" > "$LOCK"

echo "installed docs system $REF at .agents/skills/$SKILL_DIR_NAME"
echo
echo "Review the diff before committing:"
echo "  git -C \"$ROOT\" status --short .agents/"

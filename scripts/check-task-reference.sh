#!/usr/bin/env bash
set -euo pipefail

TASK_FILE=""
CHECKLIST_FILE=""

usage() {
  cat <<'EOF'
Usage: scripts/check-task-reference.sh --task tasks/NNN-name.md [--checklist path]
       scripts/check-task-reference.sh --checklist path

Validates task-lifecycle metadata without staging, committing, pushing, resetting, rebasing, or cleaning.

Checks:
- referenced task card exists under tasks/*.md
- optional checklist/final-response text includes manual Android testing status
- optional checklist/final-response text includes checks run and known gaps/follow-up wording

When --task is omitted, the script tries to find one tasks/*.md reference in --checklist.
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --task)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --task" >&2
        exit 1
      fi
      TASK_FILE="$2"
      shift 2
      ;;
    --checklist)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --checklist" >&2
        exit 1
      fi
      CHECKLIST_FILE="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [ -n "$CHECKLIST_FILE" ] && [ ! -f "$CHECKLIST_FILE" ]; then
  echo "Checklist/final-response file not found: $CHECKLIST_FILE" >&2
  exit 1
fi

if [ -z "$TASK_FILE" ] && [ -n "$CHECKLIST_FILE" ]; then
  TASK_FILE="$(grep -Eo 'tasks/[A-Za-z0-9._-]+\.md' "$CHECKLIST_FILE" | head -1 || true)"
fi

if [ -z "$TASK_FILE" ]; then
  echo "No task file provided or found. Pass --task tasks/NNN-name.md or include one in --checklist." >&2
  exit 1
fi

if [[ ! "$TASK_FILE" =~ ^tasks/[^/]+\.md$ ]]; then
  echo "Task reference must be a direct tasks/*.md path, got: $TASK_FILE" >&2
  exit 1
fi

if [ ! -f "$TASK_FILE" ]; then
  echo "Referenced task card does not exist: $TASK_FILE" >&2
  exit 1
fi

echo "Task card exists: $TASK_FILE"

if [ -n "$CHECKLIST_FILE" ]; then
  check_contains() {
    local label="$1"
    local pattern="$2"
    if grep -Eiq "$pattern" "$CHECKLIST_FILE"; then
      echo "Checklist includes $label."
    else
      echo "Checklist/final-response file is missing $label." >&2
      echo "Expected pattern: $pattern" >&2
      exit 1
    fi
  }

  check_contains "checks run" 'checks run|commands run|validation'
  check_contains "manual Android testing status" 'manual (android )?(testing )?status|manual testing|android status|not run'
  check_contains "known gaps/follow-up status" 'known gaps|follow-up|follow up|risks|not tested'
fi

echo "Task lifecycle metadata check passed."

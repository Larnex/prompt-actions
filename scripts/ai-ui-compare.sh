#!/usr/bin/env bash
set -euo pipefail

TASK_ID=""
BEFORE_DIR=""
AFTER_DIR=""
OUT_DIR=""

usage() {
  cat <<'EOF'
Usage: scripts/ai-ui-compare.sh --task <task-id>
       scripts/ai-ui-compare.sh --before <dir> --after <dir> [--output-dir <dir>]

Creates a lightweight local comparison report for Android UI snapshot artifacts.
This does not perform pixel-diff analysis; it inventories before/after files,
checksums screenshots, and points agents to the artifacts to inspect manually.

Options:
  --task <task-id>       Compare .ai/ui/<task-id>/before and .ai/ui/<task-id>/after.
  --before <dir>         Explicit before snapshot directory.
  --after <dir>          Explicit after snapshot directory.
  --output-dir <dir>     Report directory. Default: .ai/ui/<task-id>/compare or .ai/ui/compare.
  -h, --help             Show this help.
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --task)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --task" >&2
        exit 1
      fi
      TASK_ID="$2"
      shift 2
      ;;
    --before)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --before" >&2
        exit 1
      fi
      BEFORE_DIR="$2"
      shift 2
      ;;
    --after)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --after" >&2
        exit 1
      fi
      AFTER_DIR="$2"
      shift 2
      ;;
    --output-dir)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --output-dir" >&2
        exit 1
      fi
      OUT_DIR="$2"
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

if [ -n "$TASK_ID" ]; then
  if [[ ! "$TASK_ID" =~ ^[A-Za-z0-9._-]+$ ]]; then
    echo "Invalid task id: $TASK_ID" >&2
    echo "Use only letters, numbers, dot, underscore, and dash." >&2
    exit 1
  fi
  BEFORE_DIR="${BEFORE_DIR:-.ai/ui/$TASK_ID/before}"
  AFTER_DIR="${AFTER_DIR:-.ai/ui/$TASK_ID/after}"
  OUT_DIR="${OUT_DIR:-.ai/ui/$TASK_ID/compare}"
else
  OUT_DIR="${OUT_DIR:-.ai/ui/compare}"
fi

if [ -z "$BEFORE_DIR" ] || [ -z "$AFTER_DIR" ]; then
  echo "Provide --task or both --before and --after." >&2
  usage >&2
  exit 1
fi

if [ ! -d "$BEFORE_DIR" ]; then
  echo "Before snapshot directory not found: $BEFORE_DIR" >&2
  exit 1
fi

if [ ! -d "$AFTER_DIR" ]; then
  echo "After snapshot directory not found: $AFTER_DIR" >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
REPORT="$OUT_DIR/report.md"
TIMESTAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

checksum_file() {
  local path="$1"
  if [ -f "$path" ]; then
    shasum -a 256 "$path" | awk '{print $1}'
  else
    echo "missing"
  fi
}

size_file() {
  local path="$1"
  if [ -f "$path" ]; then
    wc -c < "$path" | tr -d ' '
  else
    echo "missing"
  fi
}

before_hash="$(checksum_file "$BEFORE_DIR/screen.png")"
after_hash="$(checksum_file "$AFTER_DIR/screen.png")"
before_size="$(size_file "$BEFORE_DIR/screen.png")"
after_size="$(size_file "$AFTER_DIR/screen.png")"

{
  echo "# Android UI Snapshot Compare"
  echo
  echo "- Generated: $TIMESTAMP"
  if [ -n "$TASK_ID" ]; then
    echo "- Task: $TASK_ID"
  fi
  echo "- Before: $BEFORE_DIR"
  echo "- After: $AFTER_DIR"
  echo
  echo "## Screenshot fingerprints"
  echo
  echo "| Phase | File | Bytes | SHA-256 |"
  echo "| --- | --- | ---: | --- |"
  echo "| before | $BEFORE_DIR/screen.png | $before_size | $before_hash |"
  echo "| after | $AFTER_DIR/screen.png | $after_size | $after_hash |"
  echo
  if [ "$before_hash" = "missing" ] || [ "$after_hash" = "missing" ]; then
    echo "Result: one or both screenshots are missing. Re-run snapshots before comparing."
  elif [ "$before_hash" = "$after_hash" ]; then
    echo "Result: before and after screenshot files are byte-identical."
  else
    echo "Result: before and after screenshot files differ. Inspect images and hierarchy XML manually."
  fi
  echo
  echo "## Artifact files"
  echo
  echo "### Before"
  find "$BEFORE_DIR" -maxdepth 1 -type f -print | sort | sed 's#^#- #'
  echo
  echo "### After"
  find "$AFTER_DIR" -maxdepth 1 -type f -print | sort | sed 's#^#- #'
  echo
  echo "## Manual validation note"
  echo
  echo "This comparison is a local visual QA aid. It is not source-app selected-text manual Android validation and does not prove copy/share/AI handoff payload correctness."
} > "$REPORT"

echo "Compare report saved to: $REPORT"

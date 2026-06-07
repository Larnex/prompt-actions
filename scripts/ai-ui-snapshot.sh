#!/usr/bin/env bash
set -euo pipefail

TASK_ID=""
PHASE=""
OUT_DIR=""

usage() {
  cat <<'EOF'
Usage: scripts/ai-ui-snapshot.sh [output-dir]
       scripts/ai-ui-snapshot.sh --task <task-id> --phase <before|after>

Captures local Android visual QA artifacts from a connected device/emulator.
Artifacts are local-only under .ai/ui/ by default and are ignored by git.

Options:
  --task <task-id>       Save to .ai/ui/<task-id>/<phase>. Use a short safe ID, e.g. task-073.
  --phase <phase>        Snapshot phase. Must be before or after when --task is used.
  --output-dir <path>    Explicit output directory. Overrides --task/--phase path.
  -h, --help             Show this help.

Default output directory: .ai/ui/latest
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
    --phase)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --phase" >&2
        exit 1
      fi
      PHASE="$2"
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
    --*)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [ -n "$OUT_DIR" ]; then
        echo "Unexpected extra argument: $1" >&2
        usage >&2
        exit 1
      fi
      OUT_DIR="$1"
      shift
      ;;
  esac
done

if [ -n "$TASK_ID" ]; then
  if [ -z "$PHASE" ]; then
    echo "--phase is required when --task is provided." >&2
    exit 1
  fi

  if [[ ! "$TASK_ID" =~ ^[A-Za-z0-9._-]+$ ]]; then
    echo "Invalid task id: $TASK_ID" >&2
    echo "Use only letters, numbers, dot, underscore, and dash." >&2
    exit 1
  fi

  if [ "$PHASE" != "before" ] && [ "$PHASE" != "after" ]; then
    echo "Invalid phase: $PHASE" >&2
    echo "Expected before or after." >&2
    exit 1
  fi

  if [ -z "$OUT_DIR" ]; then
    OUT_DIR=".ai/ui/$TASK_ID/$PHASE"
  fi
fi

OUT_DIR="${OUT_DIR:-.ai/ui/latest}"
mkdir -p "$OUT_DIR"

if ! command -v adb >/dev/null 2>&1; then
  echo "adb not found. Install Android platform-tools and retry." >&2
  exit 1
fi

DEVICE="${ANDROID_SERIAL:-}"

if [ -z "$DEVICE" ]; then
  DEVICES="$(adb devices | awk 'NR > 1 && $2 == "device" {print $1}')"
  DEVICE_COUNT="$(printf '%s\n' "$DEVICES" | sed '/^$/d' | wc -l | tr -d ' ')"

  if [ "$DEVICE_COUNT" -eq 1 ]; then
    DEVICE="$DEVICES"
  elif [ "$DEVICE_COUNT" -eq 0 ]; then
    echo "No Android device/emulator found." >&2
    exit 1
  else
    echo "Multiple Android devices/emulators found; set ANDROID_SERIAL." >&2
    printf 'Connected devices:\n' >&2
    printf '%s\n' "$DEVICES" | sed 's/^/  /' >&2
    exit 1
  fi
fi

TIMESTAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

echo "Using device: $DEVICE"
echo "Saving snapshot to: $OUT_DIR"

adb -s "$DEVICE" wait-for-device

# Device and run metadata.
{
  echo "timestamp=$TIMESTAMP"
  echo "device=$DEVICE"
  echo "task_id=$TASK_ID"
  echo "phase=$PHASE"
  echo "output_dir=$OUT_DIR"
} > "$OUT_DIR/metadata.txt"

{
  echo "=== adb device ==="
  echo "$DEVICE"
  echo
  echo "=== model ==="
  adb -s "$DEVICE" shell getprop ro.product.model || true
  echo
  echo "=== manufacturer ==="
  adb -s "$DEVICE" shell getprop ro.product.manufacturer || true
  echo
  echo "=== android version ==="
  adb -s "$DEVICE" shell getprop ro.build.version.release || true
  echo
  echo "=== sdk ==="
  adb -s "$DEVICE" shell getprop ro.build.version.sdk || true
  echo
  echo "=== wm size ==="
  adb -s "$DEVICE" shell wm size || true
  echo
  echo "=== wm density ==="
  adb -s "$DEVICE" shell wm density || true
  echo
  echo "=== display ==="
  adb -s "$DEVICE" shell dumpsys display | grep -E "mDisplayId|DisplayDeviceInfo|mCurrentDisplayRect|mBaseDisplayInfo" || true
} > "$OUT_DIR/device.txt"

# Screenshot.
adb -s "$DEVICE" exec-out screencap -p > "$OUT_DIR/screen.png"

# UI hierarchy.
adb -s "$DEVICE" shell uiautomator dump /sdcard/window.xml >/dev/null || true
adb -s "$DEVICE" pull /sdcard/window.xml "$OUT_DIR/window.xml" >/dev/null || true
adb -s "$DEVICE" shell rm /sdcard/window.xml >/dev/null 2>&1 || true

# Current focused Activity / app window.
adb -s "$DEVICE" shell dumpsys window \
  | grep -E "mCurrentFocus|mFocusedApp|mInputMethodTarget|mFocusedWindow" \
  > "$OUT_DIR/focus.txt" || true

# Recent logs: broad context plus React Native-focused subset.
adb -s "$DEVICE" logcat -d -t 1000 > "$OUT_DIR/logcat.txt" || true
adb -s "$DEVICE" logcat -d -t 500 ReactNativeJS:V ReactNative:V '*:S' \
  > "$OUT_DIR/logcat-react-native.txt" || true

# Lightweight artifact manifest for agents and reports.
{
  echo "# Android UI Snapshot"
  echo
  echo "- Generated: $TIMESTAMP"
  echo "- Device: $DEVICE"
  if [ -n "$TASK_ID" ]; then
    echo "- Task: $TASK_ID"
    echo "- Phase: $PHASE"
  fi
  echo "- Output: $OUT_DIR"
  echo
  echo "## Files"
  echo
  find "$OUT_DIR" -maxdepth 1 -type f -print | sort | sed 's#^#- #'
  echo
  echo "## Manual validation note"
  echo
  echo "This snapshot is a local visual QA artifact. It is not proof of real source-app selected-text manual Android testing."
} > "$OUT_DIR/README.md"

echo "Snapshot saved to: $OUT_DIR"
echo "Files:"
ls -la "$OUT_DIR"

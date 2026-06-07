#!/usr/bin/env bash
set -euo pipefail

OUT_DIR="${1:-.ai/ui/latest}"
mkdir -p "$OUT_DIR"

DEVICE="${ANDROID_SERIAL:-}"

if [ -z "$DEVICE" ]; then
  DEVICE="$(adb devices | awk 'NR==2 {print $1}')"
fi

if [ -z "$DEVICE" ]; then
  echo "No Android device/emulator found."
  exit 1
fi

echo "Using device: $DEVICE"

adb -s "$DEVICE" wait-for-device

# Device info
{
  echo "=== wm size ==="
  adb -s "$DEVICE" shell wm size || true
  echo
  echo "=== wm density ==="
  adb -s "$DEVICE" shell wm density || true
} > "$OUT_DIR/device.txt"

# Screenshot
adb -s "$DEVICE" exec-out screencap -p > "$OUT_DIR/screen.png"

# UI hierarchy
adb -s "$DEVICE" shell uiautomator dump /sdcard/window.xml >/dev/null || true
adb -s "$DEVICE" pull /sdcard/window.xml "$OUT_DIR/window.xml" >/dev/null || true

# Current focused Activity / app window
adb -s "$DEVICE" shell dumpsys window \
  | grep -E "mCurrentFocus|mFocusedApp" \
  > "$OUT_DIR/focus.txt" || true

# Recent RN logs
adb -s "$DEVICE" logcat -d -t 500 ReactNativeJS:V ReactNative:V '*:S' \
  > "$OUT_DIR/logcat.txt" || true

echo "Snapshot saved to: $OUT_DIR"
echo "Files:"
ls -la "$OUT_DIR"

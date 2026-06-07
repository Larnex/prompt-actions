#!/usr/bin/env bash
set -euo pipefail

OUT_ROOT=".ai/e2e"
OUT_DIR="${E2E_DEBUG_OUTPUT:-${OUT_ROOT}/latest}"
FLOW="${1:-e2e/maestro/management-ui-cleanup.yaml}"

usage() {
  cat <<'EOF'
Usage: scripts/e2e-rn-smoke.sh [flow-path]

Runs a React Native Maestro smoke flow against an installed Expo development build.
Start Metro first with `npm run start`. The script runs adb reverse for 127.0.0.1:8081.
Set ANDROID_SERIAL when multiple Android devices/emulators are connected.
Set E2E_DEBUG_OUTPUT to override the Maestro artifact directory.
EOF
}

if [ "$FLOW" = "--help" ] || [ "$FLOW" = "-h" ]; then
  usage
  exit 0
fi

select_device() {
  if [ -n "${ANDROID_SERIAL:-}" ]; then
    echo "$ANDROID_SERIAL"
    return
  fi

  devices=()
  while IFS= read -r device; do
    devices+=("$device")
  done < <(adb devices | awk 'NR > 1 && $2 == "device" { print $1 }')

  if [ "${#devices[@]}" -eq 0 ]; then
    echo "No Android device/emulator found. Start one or set ANDROID_SERIAL." >&2
    exit 1
  fi

  if [ "${#devices[@]}" -gt 1 ]; then
    echo "Multiple Android devices/emulators found:" >&2
    printf '  %s\n' "${devices[@]}" >&2
    echo "Set ANDROID_SERIAL to choose one." >&2
    exit 1
  fi

  echo "${devices[0]}"
}

if [ ! -f "$FLOW" ]; then
  echo "Maestro flow not found: $FLOW" >&2
  exit 1
fi

if ! command -v maestro >/dev/null 2>&1; then
  echo "Maestro CLI was not found on PATH." >&2
  exit 1
fi

DEVICE="$(select_device)"
mkdir -p "$OUT_DIR"

echo "Using Android device/emulator: $DEVICE"
echo "React Native Maestro flow: $FLOW"
echo "Maestro debug output: $OUT_DIR"
echo "Expected Metro URL: http://127.0.0.1:8081"

adb -s "$DEVICE" wait-for-device
adb -s "$DEVICE" reverse tcp:8081 tcp:8081

echo "Running Maestro flow. If this fails at app launch, confirm Metro is running with: npm run start"
maestro test --device "$DEVICE" --debug-output "$OUT_DIR" "$FLOW"

echo "React Native E2E smoke passed. Artifacts: $OUT_DIR"

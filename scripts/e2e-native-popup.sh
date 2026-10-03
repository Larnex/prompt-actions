#!/usr/bin/env bash
set -euo pipefail

APP_ID="com.promptactions.app"
ACTIVITY="${APP_ID}/.ProcessTextPopupActivity"
OUT_ROOT=".ai/e2e"
OUT_DIR="${E2E_DEBUG_OUTPUT:-${OUT_ROOT}/latest}"
SCENARIO="${1:-}"

usage() {
  cat <<'EOF'
Usage: scripts/e2e-native-popup.sh <happy|empty|long|polish|extra-long>

Runs a direct Android ACTION_PROCESS_TEXT launch followed by the matching Maestro flow.
Set ANDROID_SERIAL when multiple Android devices/emulators are connected.
Set E2E_DEBUG_OUTPUT to override the Maestro artifact directory.
EOF
}

if [ -z "$SCENARIO" ] || [ "$SCENARIO" = "--help" ] || [ "$SCENARIO" = "-h" ]; then
  usage
  exit 0
fi

shell_quote() {
  printf "'%s'" "$(printf "%s" "$1" | sed "s/'/'\\\\''/g")"
}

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

case "$SCENARIO" in
  happy)
    FLOW="e2e/maestro/process-text-happy.yaml"
    TEXT="Prompt Actions smoke test selected text."
    CLEAR_APP_STATE=1
    ;;
  empty)
    FLOW="e2e/maestro/process-text-empty.yaml"
    TEXT="   "
    CLEAR_APP_STATE=1
    ;;
  long)
    FLOW="e2e/maestro/process-text-long.yaml"
    TEXT="Prompt Actions long smoke selected text. This deliberately long selected text checks that the native popup can display a bounded selected-text preview, still show template choices, generate a prompt, and keep user-mediated handoff actions reachable without sending anything to third-party apps automatically. Line two preserves multiline selected text behavior."
    CLEAR_APP_STATE=1
    ;;
  polish)
    FLOW="e2e/maestro/native-popup-m16-polish.yaml"
    TEXT="Prompt Actions M16 polish smoke selected text. This deliberately long selected text checks that tighter popup sizing still leaves the template picker, generated prompt preview, and bottom actions reachable after template selection. Line two preserves multiline selected text behavior."
    CLEAR_APP_STATE=1
    ;;
  extra-long)
    FLOW="e2e/maestro/native-popup-extra-long-actions.yaml"
    TEXT="Prompt Actions extra-long action reachability smoke selected text. This deliberately extra-long selected text checks that generated prompt content can grow enough to require parent popup scrolling while user-mediated bottom actions remain reachable. Paragraph one: Android process text payloads can include long article excerpts, copied documentation, study notes, or message threads. Paragraph two: the native popup should keep selected text and generated prompt previews bounded, preserve multiline text, and avoid sending anything to third-party apps during validation. Paragraph three: this smoke does not tap Copy prompt, Share, or AI target rows; it only verifies those visible actions can be reached after template selection."
    CLEAR_APP_STATE=1
    ;;
  *)
    echo "Unknown native popup scenario: $SCENARIO" >&2
    usage >&2
    exit 1
    ;;
esac

DEVICE="$(select_device)"
mkdir -p "$OUT_DIR"

if ! command -v maestro >/dev/null 2>&1; then
  echo "Maestro CLI was not found on PATH." >&2
  exit 1
fi

echo "Using Android device/emulator: $DEVICE"
echo "Maestro debug output: $OUT_DIR"

adb -s "$DEVICE" wait-for-device

if [ "$CLEAR_APP_STATE" -eq 1 ]; then
  echo "Clearing app state for deterministic fallback native popup scenario."
  adb -s "$DEVICE" shell pm clear "$APP_ID" >/dev/null
fi

adb -s "$DEVICE" shell am force-stop "$APP_ID" >/dev/null

echo "Launching ProcessTextPopupActivity with ACTION_PROCESS_TEXT."
QUOTED_TEXT="$(shell_quote "$TEXT")"
adb -s "$DEVICE" shell "am start -W \
  -a android.intent.action.PROCESS_TEXT \
  -t text/plain \
  --es android.intent.extra.PROCESS_TEXT $QUOTED_TEXT \
  --ez android.intent.extra.PROCESS_TEXT_READONLY true \
  -n $ACTIVITY"

# Bootstrap default template titles come from the shared native contract, so flows never hard-code them.
# Exposes DEFAULT_TEMPLATE_TITLE_1..N (1-based, in contract order) to Maestro flows.
TITLE_ENV_ARGS=()
while IFS= read -r env_arg; do
  TITLE_ENV_ARGS+=(-e "$env_arg")
done < <(node -e '
const contract = require("./contracts/native-shared.json");
contract.defaultPromptTemplates.forEach((template, index) => {
  console.log(`DEFAULT_TEMPLATE_TITLE_${index + 1}=${template.title}`);
});
')

echo "Running Maestro flow: $FLOW"
maestro test --device "$DEVICE" --debug-output "$OUT_DIR" "${TITLE_ENV_ARGS[@]}" "$FLOW"

echo "Native popup E2E scenario '$SCENARIO' passed. Artifacts: $OUT_DIR"

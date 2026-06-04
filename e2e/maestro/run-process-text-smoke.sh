#!/usr/bin/env bash
set -euo pipefail

APP_ID="com.promptactions.app"
ACTIVITY="${APP_ID}/.ProcessTextPopupActivity"
PROCESS_TEXT_EXTRA="android.intent.extra.PROCESS_TEXT"
READONLY_EXTRA="android.intent.extra.PROCESS_TEXT_READONLY"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEVICE_ID="${1:-${ANDROID_SERIAL:-}}"

adb_args=()
maestro_args=()
if [[ -n "${DEVICE_ID}" ]]; then
  adb_args=(-s "${DEVICE_ID}")
  maestro_args=(--device "${DEVICE_ID}")
fi

shell_quote() {
  local value="$1"
  printf "'%s'" "${value//\'/\'\\\'\'}"
}

adb_for_device() {
  adb "${adb_args[@]}" "$@"
}

ensure_app_installed() {
  if ! adb_for_device shell pm path "${APP_ID}" >/dev/null 2>&1; then
    echo "${APP_ID} is not installed on the target device. Run npm run android first." >&2
    exit 1
  fi
}

prepare_device() {
  adb_for_device shell input keyevent WAKEUP >/dev/null 2>&1 || true
  adb_for_device shell wm dismiss-keyguard >/dev/null 2>&1 || true
}

launch_process_text() {
  local selected_text="$1"
  local quoted_text
  quoted_text="$(shell_quote "${selected_text}")"

  adb_for_device shell am force-stop "${APP_ID}" >/dev/null
  adb_for_device shell "am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es ${PROCESS_TEXT_EXTRA} ${quoted_text} --ez ${READONLY_EXTRA} true -n ${ACTIVITY}" >/dev/null
  sleep 1
}

run_flow() {
  local flow_file="$1"
  maestro test "${maestro_args[@]}" "${flow_file}"
}

ensure_app_installed
prepare_device

LONG_SELECTED_TEXT="$(cat <<'EOF'
Task 022 long selected text start.
This deterministic local-only selected text is intentionally long enough to exercise the bounded native popup preview without sending anything to another app. It includes multiple sentences and line breaks so the smoke test covers a realistic selected-text shape.

Paragraph two repeats the same idea with different words: the popup should stay usable, template choices should remain reachable, and generated prompt actions should remain reachable after a template is selected. The full selected text should remain the source for template rendering, not only the visible preview text.

Paragraph three adds more length to make the selected-text preview overflow its bounded box on typical emulator screens. The test cannot reliably assert the inner scroll offset, but it can verify that very long selected text does not block template selection or handoff action reachability.

Paragraph four keeps the content local and deterministic. No third-party app handoff is triggered by this smoke test. The generated prompt preview should appear after template selection, and Copy prompt plus More apps should remain available for explicit user-mediated actions.
Task 022 long selected text end.
EOF
)"

launch_process_text "Prompt Actions smoke test selected text."
run_flow "${SCRIPT_DIR}/process-text-happy.yaml"

launch_process_text "   "
run_flow "${SCRIPT_DIR}/process-text-empty.yaml"

launch_process_text "${LONG_SELECTED_TEXT}"
run_flow "${SCRIPT_DIR}/process-text-long.yaml"

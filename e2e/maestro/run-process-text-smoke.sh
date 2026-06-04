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

launch_process_text "Prompt Actions smoke test selected text."
run_flow "${SCRIPT_DIR}/process-text-happy.yaml"

launch_process_text "   "
run_flow "${SCRIPT_DIR}/process-text-empty.yaml"

launch_process_text "This is a long selected text smoke test for Prompt Actions. It intentionally repeats enough content to exercise the bounded native popup preview while keeping generated prompts based on the full selected text. This is a long selected text smoke test for Prompt Actions. It intentionally repeats enough content to exercise the bounded native popup preview while keeping generated prompts based on the full selected text."
run_flow "${SCRIPT_DIR}/process-text-long.yaml"

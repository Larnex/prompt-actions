#!/usr/bin/env bash
set -euo pipefail

APP_ID="com.promptactions.app"
DEV_CLIENT_SCHEME="exp+prompt-actions"
POPUP_ACTIVITY="${APP_ID}/.ProcessTextPopupActivity"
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

url_encode() {
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$1"
}

launch_full_app() {
  local dev_server_url="${EXPO_DEV_SERVER_URL:-http://127.0.0.1:8081}"
  local bundle_url="${dev_server_url%/}?disableOnboarding=1"
  local encoded_bundle_url
  local dev_client_url

  encoded_bundle_url="$(url_encode "${bundle_url}")"
  dev_client_url="${DEV_CLIENT_SCHEME}://expo-development-client/?url=${encoded_bundle_url}"

  adb_for_device reverse tcp:8081 tcp:8081 >/dev/null 2>&1 || true
  adb_for_device shell am force-stop "${APP_ID}" >/dev/null
  adb_for_device shell "am start -W -a android.intent.action.VIEW -d $(shell_quote "${dev_client_url}")" >/dev/null
  sleep 4
}

launch_process_text() {
  local selected_text="$1"
  local quoted_text
  quoted_text="$(shell_quote "${selected_text}")"

  adb_for_device shell am force-stop "${APP_ID}" >/dev/null
  adb_for_device shell "am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es ${PROCESS_TEXT_EXTRA} ${quoted_text} --ez ${READONLY_EXTRA} true -n ${POPUP_ACTIVITY}" >/dev/null
  sleep 1
}

run_flow() {
  local flow_file="$1"
  maestro test "${maestro_args[@]}" "${flow_file}"
}

ensure_app_installed
prepare_device

launch_full_app
run_flow "${SCRIPT_DIR}/template-editor.yaml"

launch_process_text "Prompt Actions template editor E2E selected text."
run_flow "${SCRIPT_DIR}/template-editor-popup-sync.yaml"

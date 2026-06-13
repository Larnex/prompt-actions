#!/usr/bin/env bash
set -euo pipefail

APP_ID="com.promptactions.app"
OUT_DIR=".ai/reports"
E2E_ARTIFACTS=".ai/e2e/release-readiness"
UI_SNAPSHOT=".ai/ui/latest"
E2E_SCENARIO="happy"
SKIP_E2E=0

usage() {
  cat <<'EOF'
Usage: scripts/release-readiness-check.sh [options]

Runs the automated release-readiness gate for demo/release-candidate checks.
This command never proves app-store readiness and never replaces manual Android
source-app validation.

Options:
  --skip-e2e                  Skip device/emulator Maestro smoke even if available.
  --e2e-scenario <scenario>    Native popup scenario to run. Default: happy.
                               Supported by e2e:native:* scripts: happy, empty,
                               long, polish, extra-long.
  --output-dir <path>          Validation report output directory. Default: .ai/reports.
  -h, --help                   Show this help.
EOF
}

shell_quote() {
  printf "'%s'" "$(printf "%s" "$1" | sed "s/'/'\\''/g")"
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --skip-e2e)
      SKIP_E2E=1
      shift
      ;;
    --e2e-scenario)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --e2e-scenario" >&2
        exit 1
      fi
      E2E_SCENARIO="$2"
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

case "$E2E_SCENARIO" in
  happy|empty|long|polish|extra-long)
    ;;
  *)
    echo "Unsupported E2E scenario: $E2E_SCENARIO" >&2
    usage >&2
    exit 1
    ;;
esac

select_device_for_optional_e2e() {
  if [ "$SKIP_E2E" -eq 1 ]; then
    return 1
  fi

  if ! command -v adb >/dev/null 2>&1; then
    return 1
  fi

  if [ -n "${ANDROID_SERIAL:-}" ]; then
    adb -s "$ANDROID_SERIAL" get-state >/dev/null 2>&1 || return 1
    echo "$ANDROID_SERIAL"
    return 0
  fi

  local devices
  local count
  devices="$(adb devices | awk 'NR > 1 && $2 == "device" { print $1 }')"
  count="$(printf '%s\n' "$devices" | sed '/^$/d' | wc -l | tr -d ' ')"

  if [ "$count" -eq 1 ]; then
    echo "$devices"
    return 0
  fi

  return 1
}

print_manual_checklist() {
  cat <<'EOF'

Automated checks this script can run:
- TypeScript, lint, Vitest, Expo config, and Android debug build validation through validate:all
- A repeat Android debug build and Expo config check
- Optional direct ACTION_PROCESS_TEXT native popup Maestro smoke when a single device/emulator and Maestro are available
- Git whitespace validation

Manual Android/source-app checks this script does not run:
- source-app contextual menu exposure
- cold selected-text launch from a real source app
- already-running selected-text launch from a real source app
- template selection shows a generated-prompt preview before actions
- copy payload contains the full generated prompt
- share payload contains the full generated prompt
- ChatGPT handoff payload, if ChatGPT is installed
- Claude handoff payload, if Claude is installed
- Gemini handoff payload, if Gemini is installed
- no backend/API/telemetry/model submission

Automated gate note: passing this script separates automated checks from manual Android/source-app validation; it is not app-store readiness.
EOF
}

mkdir -p "$OUT_DIR" "$E2E_ARTIFACTS"

KNOWN_GAPS=(
  "Manual source-app contextual-menu exposure is still required before public claims."
  "Manual cold and already-running selected-text launch checks from a real source app are still required."
  "Manual Copy prompt, share payload, and ChatGPT, Claude, and Gemini handoff payload checks are still required when those apps are installed."
  "This automated gate distinguishes automated checks from manual Android/source-app validation but does not prove app-store readiness and does not submit to any store."
)

EXTRA_ARGS=(
  --no-default
  --command "Validate all::npm run validate:all"
  --command "Android debug build repeat::npm run validate:android"
  --command "Expo config check repeat::npm run validate:config"
  --command "Whitespace check::git diff --check"
)

E2E_STATUS="skipped"
E2E_NOTE="Device/emulator Maestro smoke was not run."
DEVICE="$(select_device_for_optional_e2e || true)"

if [ "$SKIP_E2E" -eq 1 ]; then
  KNOWN_GAPS+=("Device/emulator Maestro smoke was skipped by --skip-e2e.")
elif [ -z "$DEVICE" ]; then
  KNOWN_GAPS+=("Device/emulator Maestro smoke was skipped because exactly one Android device/emulator was not available or ANDROID_SERIAL was not set.")
elif ! command -v maestro >/dev/null 2>&1; then
  KNOWN_GAPS+=("Device/emulator Maestro smoke was skipped because Maestro CLI was not found on PATH.")
else
  QUOTED_DEVICE="$(shell_quote "$DEVICE")"
  QUOTED_ARTIFACTS="$(shell_quote "$E2E_ARTIFACTS")"
  E2E_COMMAND="adb -s $QUOTED_DEVICE install -r android/app/build/outputs/apk/debug/app-debug.apk && ANDROID_SERIAL=$QUOTED_DEVICE E2E_DEBUG_OUTPUT=$QUOTED_ARTIFACTS npm run e2e:native:$E2E_SCENARIO"
  EXTRA_ARGS+=(--command "Native popup Maestro smoke ($E2E_SCENARIO)::${E2E_COMMAND}")
  E2E_STATUS="requested"
  E2E_NOTE="Native popup Maestro smoke scenario '$E2E_SCENARIO' requested on $DEVICE."
fi

VALIDATE_ARGS=(
  --output-dir "$OUT_DIR"
  --e2e-artifacts "$E2E_ARTIFACTS"
  --ui-snapshot "$UI_SNAPSHOT"
  --manual-status "Not run by automation. Real source-app selected-text manual Android checks, template preview checks, copy/share payload checks, and ChatGPT, Claude, and Gemini handoff checks remain required before public release claims unless recorded from real installed-app testing."
)

for gap in "${KNOWN_GAPS[@]}"; do
  VALIDATE_ARGS+=(--known-gap "$gap")
done

print_manual_checklist

echo
echo "Running automated release-readiness gate..."
echo "E2E status: $E2E_STATUS"
echo "$E2E_NOTE"
echo

set +e
./scripts/validate-report.sh "${VALIDATE_ARGS[@]}" "${EXTRA_ARGS[@]}"
REPORT_EXIT=$?
set -e

REPORT_JSON="$OUT_DIR/latest-validation.json"
RELEASE_REPORT="$OUT_DIR/latest-release-readiness.md"

if [ -f "$REPORT_JSON" ]; then
  REPORT_JSON="$REPORT_JSON" RELEASE_REPORT="$RELEASE_REPORT" E2E_NOTE="$E2E_NOTE" node <<'NODE'
const fs = require('fs');

const reportPath = process.env.REPORT_JSON;
const outPath = process.env.RELEASE_REPORT;
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const failed = report.commands.filter((command) => command.status === 'failed');
const skipped = report.commands.filter((command) => command.status === 'skipped');
const commandRows = report.commands.map((command) => `| ${command.name} | \`${command.command}\` | ${command.status} | ${command.exitCode ?? ''} | ${command.logPath ?? ''} |`).join('\n');
const list = (items) => items.length > 0 ? items.map((item) => `- ${item}`).join('\n') : '- None';

const markdown = `# Release Readiness Gate

Generated: ${report.generatedAt}

Automated gate result: **${report.result}**

This report is an automated gate only. It distinguishes automated checks from manual Android/source-app validation and never proves app-store readiness, source-app contextual-menu exposure, copy/share payload correctness, or ChatGPT/Claude/Gemini handoff correctness by itself.

## Commands

| Name | Command | Status | Exit | Log / Artifact |
| --- | --- | --- | --- | --- |
${commandRows}

## Failed commands

${list(failed.map((command) => `${command.name} (${command.logPath ?? 'no log'})`))}

## Skipped commands

${list(skipped.map((command) => `${command.name} (${command.logPath ?? 'no artifact'})`))}

## Artifacts

- Validation report: ${reportPath}
- E2E artifacts: ${report.artifacts.e2e}
- UI snapshot: ${report.artifacts.uiSnapshot}

## Manual checks still required

- source-app contextual menu exposure
- cold selected-text launch from a real source app
- already-running selected-text launch from a real source app
- template selection shows a generated-prompt preview before actions
- copy payload contains the full generated prompt
- share payload contains the full generated prompt
- ChatGPT handoff payload, if ChatGPT is installed
- Claude handoff payload, if Claude is installed
- Gemini handoff payload, if Gemini is installed
- no backend/API/telemetry/model submission

## Known gaps

${list(report.knownGaps)}
`;

fs.writeFileSync(outPath, markdown);
NODE
  echo
  echo "Wrote release-readiness summary: $RELEASE_REPORT"
else
  echo "Validation JSON report was not written; release-readiness summary could not be generated." >&2
fi

print_manual_checklist

exit "$REPORT_EXIT"

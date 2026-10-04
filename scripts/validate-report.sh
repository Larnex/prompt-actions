#!/usr/bin/env bash
set -euo pipefail

OUT_DIR=".ai/reports"
RUN_DEFAULT=1
RUN_ALL=0
SKIP_ANDROID=0
MANUAL_STATUS="Not run. This report does not prove manual Android/source-app testing."
KNOWN_GAPS="Device/emulator E2E, UI snapshot validation, and real source-app selected-text manual testing are skipped unless run separately and recorded."
E2E_ARTIFACTS=".ai/e2e/latest"
UI_SNAPSHOT=".ai/ui/latest"
EXTRA_COMMANDS=()

usage() {
  cat <<'EOF'
Usage: scripts/validate-report.sh [options]

Generates AI-readable validation reports at .ai/reports/latest-validation.md and .ai/reports/latest-validation.json.

Options:
  --all                         Run validate, Expo config, and Android build checks.
  --skip-android                With --all, skip the Android debug build and record it as skipped.
  --no-default                  Do not run the default `npm run validate` command.
  --command "Name::command"      Add one command to run and record.
  --manual-status "text"         Record manual Android testing status.
  --known-gap "text"             Record a known gap. Can be repeated.
  --e2e-artifacts "path"         Record E2E artifact path. Default: .ai/e2e/latest.
  --ui-snapshot "path"           Record UI snapshot path. Default: .ai/ui/latest.
  --output-dir "path"            Output directory. Default: .ai/reports.
  -h, --help                    Show this help.

Default behavior runs `npm run validate`, skips device/E2E/UI checks, and writes both Markdown and JSON reports.
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --all)
      RUN_ALL=1
      shift
      ;;
    --skip-android)
      SKIP_ANDROID=1
      shift
      ;;
    --no-default)
      RUN_DEFAULT=0
      shift
      ;;
    --command)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --command" >&2
        exit 1
      fi
      EXTRA_COMMANDS+=("$2")
      shift 2
      ;;
    --manual-status)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --manual-status" >&2
        exit 1
      fi
      MANUAL_STATUS="$2"
      shift 2
      ;;
    --known-gap)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --known-gap" >&2
        exit 1
      fi
      if [ -z "$KNOWN_GAPS" ]; then
        KNOWN_GAPS="$2"
      else
        KNOWN_GAPS="${KNOWN_GAPS}
$2"
      fi
      shift 2
      ;;
    --e2e-artifacts)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --e2e-artifacts" >&2
        exit 1
      fi
      E2E_ARTIFACTS="$2"
      shift 2
      ;;
    --ui-snapshot)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --ui-snapshot" >&2
        exit 1
      fi
      UI_SNAPSHOT="$2"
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

mkdir -p "$OUT_DIR/logs"
RECORDS_FILE="$OUT_DIR/command-records.tsv"
: > "$RECORDS_FILE"

append_record() {
  local name="$1"
  local command="$2"
  local status="$3"
  local exit_code="$4"
  local log_path="$5"
  printf '%s\t%s\t%s\t%s\t%s\n' "$name" "$command" "$status" "$exit_code" "$log_path" >> "$RECORDS_FILE"
}

run_command() {
  local name="$1"
  local command="$2"
  local slug
  slug="$(printf '%s' "$name" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-|-$//g')"
  local log_path="$OUT_DIR/logs/${slug}.log"

  echo "Running: $name"
  set +e
  bash -lc "$command" > "$log_path" 2>&1
  local exit_code=$?
  set -e

  if [ "$exit_code" -eq 0 ]; then
    append_record "$name" "$command" "passed" "$exit_code" "$log_path"
  else
    append_record "$name" "$command" "failed" "$exit_code" "$log_path"
  fi
}

if [ "$RUN_DEFAULT" -eq 1 ]; then
  run_command "Local validation" "npm run validate"
else
  append_record "Local validation" "npm run validate" "skipped" "" ""
fi

if [ "$RUN_ALL" -eq 1 ]; then
  run_command "Expo config validation" "npm run validate:config"
  if [ "$SKIP_ANDROID" -eq 1 ]; then
    append_record "Android debug build" "npm run validate:android" "skipped" "" ""
  else
    run_command "Android debug build" "npm run validate:android"
  fi
else
  append_record "Expo config validation" "npm run validate:config" "skipped" "" ""
  append_record "Android debug build" "npm run validate:android" "skipped" "" ""
fi

if [ "${#EXTRA_COMMANDS[@]}" -gt 0 ]; then
  for item in "${EXTRA_COMMANDS[@]}"; do
    if [[ "$item" != *"::"* ]]; then
      echo "Invalid --command value. Expected Name::command, got: $item" >&2
      exit 1
    fi
    run_command "${item%%::*}" "${item#*::}"
  done
fi

append_record "E2E validation" "npm run e2e:*" "skipped" "" "$E2E_ARTIFACTS"
append_record "UI snapshot validation" "npm run ui:snapshot" "skipped" "" "$UI_SNAPSHOT"

TIMESTAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
BRANCH="$(git branch --show-current 2>/dev/null || true)"
STATUS_SHORT="$(git status --short --branch 2>/dev/null || true)"
CHANGED_FILES="$(git status --short 2>/dev/null | sed -E 's/^...//' || true)"
REPORT_MD="$OUT_DIR/latest-validation.md"
REPORT_JSON="$OUT_DIR/latest-validation.json"

export TIMESTAMP BRANCH STATUS_SHORT CHANGED_FILES MANUAL_STATUS KNOWN_GAPS E2E_ARTIFACTS UI_SNAPSHOT RECORDS_FILE REPORT_MD REPORT_JSON

node <<'NODE'
const fs = require('fs');

const readEnv = (name) => process.env[name] || '';
const splitLines = (value) => value.split(/\r?\n/).filter(Boolean);

const records = fs.readFileSync(readEnv('RECORDS_FILE'), 'utf8')
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => {
    const [name, command, status, exitCode, logPath] = line.split('\t');
    return {
      name,
      command,
      status,
      exitCode: exitCode === '' ? null : Number(exitCode),
      logPath: logPath || null,
    };
  });

const failed = records.filter((record) => record.status === 'failed');
const passed = records.filter((record) => record.status === 'passed');
const skipped = records.filter((record) => record.status === 'skipped');
const result = failed.length > 0 ? 'failed' : 'passed';

const report = {
  schemaVersion: 1,
  generatedAt: readEnv('TIMESTAMP'),
  result,
  git: {
    branch: readEnv('BRANCH') || null,
    statusShort: splitLines(readEnv('STATUS_SHORT')),
    changedFiles: splitLines(readEnv('CHANGED_FILES')),
  },
  commands: records,
  artifacts: {
    e2e: readEnv('E2E_ARTIFACTS'),
    uiSnapshot: readEnv('UI_SNAPSHOT'),
  },
  manualAndroidTesting: readEnv('MANUAL_STATUS'),
  knownGaps: splitLines(readEnv('KNOWN_GAPS')),
  summary: {
    passed: passed.length,
    failed: failed.length,
    skipped: skipped.length,
  },
};

const bulletList = (items, emptyText = '- None') => items.length > 0 ? items.map((item) => `- ${item}`).join('\n') : emptyText;
const commandRows = records.map((record) => `| ${record.name} | \`${record.command}\` | ${record.status} | ${record.exitCode ?? ''} | ${record.logPath ?? ''} |`).join('\n');
const gaps = report.knownGaps.length > 0 ? report.knownGaps : ['None recorded.'];

const markdown = `# Validation Report

Generated: ${report.generatedAt}

Result: **${report.result}**

## Git

Branch: ${report.git.branch ?? '(unknown)'}

Status:

${bulletList(report.git.statusShort)}

Changed files:

${bulletList(report.git.changedFiles)}

## Commands

| Name | Command | Status | Exit | Log / Artifact |
| --- | --- | --- | --- | --- |
${commandRows}

## Artifacts

- E2E artifacts: ${report.artifacts.e2e}
- UI snapshot: ${report.artifacts.uiSnapshot}

## Manual Android testing status

${report.manualAndroidTesting}

## Known gaps

${bulletList(gaps)}

## Summary

- Passed commands: ${report.summary.passed}
- Failed commands: ${report.summary.failed}
- Skipped commands: ${report.summary.skipped}
`;

fs.writeFileSync(readEnv('REPORT_JSON'), `${JSON.stringify(report, null, 2)}\n`);
fs.writeFileSync(readEnv('REPORT_MD'), markdown);
NODE

cat "$REPORT_MD"
echo
echo "Wrote JSON report: $REPORT_JSON"

if grep -q $'\tfailed\t' "$RECORDS_FILE"; then
  exit 1
fi

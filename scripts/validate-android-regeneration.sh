#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(pwd)"
TMP_PARENT="${TMPDIR:-/tmp}"
KEEP_TEMP=0
SKIP_BUILD=0
RUN_E2E=0
TEMP_DIR=""

KOTLIN_FILES=(
  AiTargetDetector.kt
  AndroidHandoffPort.kt
  DefaultPopupTemplates.kt
  Handoff.kt
  NativePopupDesign.kt
  ProcessTextPopupActivity.kt
  ProcessTextState.kt
  PromptTemplateRenderer.kt
  SharedAiTargetSettingsStorage.kt
  SharedTemplateStorage.kt
)

usage() {
  cat <<'EOF'
Usage: scripts/validate-android-regeneration.sh [options]

Safely validates Android native reproducibility from the local Expo config plugin.
The script creates a temporary copy outside the main working tree, runs Expo prebuild there,
checks the generated Android contract, compares generated Kotlin files with plugin templates,
and runs an Android debug build unless --skip-build is passed.

Options:
  --keep-temp        Do not delete the temporary copy after the run.
  --skip-build       Skip the Gradle :app:assembleDebug step.
  --run-e2e          After build, install/run direct native popup happy-path E2E from temp output.
  --tmp-parent PATH  Parent directory for the temporary copy. Default: TMPDIR or /tmp.
  -h, --help         Show this help.

Guardrail: never run `expo prebuild --clean` in the main working tree.
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --keep-temp)
      KEEP_TEMP=1
      shift
      ;;
    --skip-build)
      SKIP_BUILD=1
      shift
      ;;
    --run-e2e)
      RUN_E2E=1
      shift
      ;;
    --tmp-parent)
      if [ "$#" -lt 2 ]; then
        echo "Missing value for --tmp-parent" >&2
        exit 1
      fi
      TMP_PARENT="$2"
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

cleanup() {
  if [ -n "$TEMP_DIR" ] && [ "$KEEP_TEMP" -eq 0 ] && [[ "$TEMP_DIR" == "$TMP_PARENT"/prompt-actions-regen-* ]]; then
    rm -rf "$TEMP_DIR"
  elif [ -n "$TEMP_DIR" ]; then
    echo "Temporary copy preserved: $TEMP_DIR"
  fi
}
trap cleanup EXIT

require_file() {
  local file="$1"
  if [ ! -f "$file" ]; then
    echo "Required file missing: $file" >&2
    exit 1
  fi
}

require_grep() {
  local pattern="$1"
  local file="$2"
  local label="$3"
  if grep -Eq "$pattern" "$file"; then
    echo "OK: $label"
  else
    echo "Missing expected generated contract: $label" >&2
    echo "File: $file" >&2
    echo "Pattern: $pattern" >&2
    exit 1
  fi
}

if [ ! -f "$ROOT_DIR/app.json" ] || [ ! -f "$ROOT_DIR/plugins/withPromptActionsAndroid.js" ]; then
  echo "Run this script from the repository root." >&2
  exit 1
fi

TEMP_DIR="$(mktemp -d "$TMP_PARENT/prompt-actions-regen-XXXXXX")"
echo "Temporary regeneration copy: $TEMP_DIR"

rsync -a \
  --exclude '/.git/' \
  --exclude '/.ai/' \
  --exclude '/.expo/' \
  --exclude '/.pi/sessions/' \
  --exclude '/android/' \
  --exclude '/ios/' \
  --exclude '/node_modules/.cache/' \
  "$ROOT_DIR/" "$TEMP_DIR/"

cd "$TEMP_DIR"

if [ ! -d node_modules ]; then
  echo "node_modules not present in temporary copy; running npm ci."
  npm ci
fi

echo "Running guarded Expo prebuild in temporary copy only."
npx expo prebuild --clean --no-install --platform android

MANIFEST="android/app/src/main/AndroidManifest.xml"
STRINGS="android/app/src/main/res/values/strings.xml"
STYLES="android/app/src/main/res/values/styles.xml"
KOTLIN_TARGET_DIR="android/app/src/main/java/com/promptactions/app"

require_file "$MANIFEST"
require_file "$STRINGS"
require_file "$STYLES"

require_grep 'android:name="\.ProcessTextPopupActivity"' "$MANIFEST" 'ProcessTextPopupActivity registered'
require_grep 'android:exported="true"' "$MANIFEST" 'process-text activity exported'
require_grep 'android:theme="@style/Theme\.App\.ProcessTextPopup"' "$MANIFEST" 'process-text popup theme applied'
require_grep 'android:name="android\.intent\.action\.PROCESS_TEXT"' "$MANIFEST" 'ACTION_PROCESS_TEXT intent filter'
require_grep 'android:mimeType="text/plain"' "$MANIFEST" 'text/plain process-text data filter'
require_grep 'android:name="com\.openai\.chatgpt"' "$MANIFEST" 'ChatGPT package visibility query'
require_grep 'android:name="com\.anthropic\.claude"' "$MANIFEST" 'Claude package visibility query'
require_grep 'android:name="com\.google\.android\.apps\.bard"' "$MANIFEST" 'Gemini package visibility query'

require_grep '<string name="app_name">Prompt Actions</string>' "$STRINGS" 'app name string'
require_grep '<string name="process_text_action_name">Prompt Actions</string>' "$STRINGS" 'process-text action string'
require_grep '<string name="process_text_generated_prompt_heading">Generated prompt</string>' "$STRINGS" 'generated prompt string'
require_grep '<string name="process_text_copy_prompt_action">Copy prompt</string>' "$STRINGS" 'copy prompt string'
require_grep '<string name="process_text_share_prompt_action">Share</string>' "$STRINGS" 'share prompt string'

require_grep '<style name="Theme\.App\.ProcessTextPopup" parent="android:style/Theme\.Material\.Light\.Dialog\.Alert">' "$STYLES" 'popup dialog style'
require_grep '<item name="android:windowIsFloating">true</item>' "$STYLES" 'floating popup style item'
require_grep '<item name="android:windowCloseOnTouchOutside">true</item>' "$STYLES" 'outside tap dismiss style item'
require_grep '<item name="android:windowNoTitle">true</item>' "$STYLES" 'no title style item'
require_grep '<item name="android:windowBackground">@android:color/transparent</item>' "$STYLES" 'transparent popup background style item'

for file in "${KOTLIN_FILES[@]}"; do
  generated="$KOTLIN_TARGET_DIR/$file"
  template="plugins/android/$file"
  require_file "$generated"
  require_file "$template"
  if diff -u "$template" "$generated" > "/tmp/prompt-actions-$file.diff"; then
    echo "OK: generated Kotlin matches plugin template: $file"
  else
    echo "Generated Kotlin drift detected for $file" >&2
    cat "/tmp/prompt-actions-$file.diff" >&2
    exit 1
  fi
done

if [ "$SKIP_BUILD" -eq 0 ]; then
  echo "Running Android debug build from regenerated output."
  (cd android && ./gradlew :app:assembleDebug)
else
  echo "Skipping Android debug build because --skip-build was passed."
fi

if [ "$RUN_E2E" -eq 1 ]; then
  if [ "$SKIP_BUILD" -eq 1 ]; then
    echo "--run-e2e requires a build; do not combine it with --skip-build." >&2
    exit 1
  fi

  echo "Installing regenerated debug APK and running native popup happy-path E2E."
  adb install -r android/app/build/outputs/apk/debug/app-debug.apk
  npm run e2e:native:happy
else
  echo "Skipping install/E2E. Pass --run-e2e to validate regenerated output on a connected Android target."
fi

echo "Android regeneration validation passed."

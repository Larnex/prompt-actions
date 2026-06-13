# Task 056: Adjust Disabled AI Target Empty Message

## Goal

Make the native popup empty AI-target message accurate when installed AI targets are hidden because the user disabled them in local settings.

## Context

This belongs to Milestone 14: Native popup settings/storage integration polish. Task 055 made the native popup read enabled AI target settings from shared SQLite. That introduced a user-visible edge case: when one or more AI apps are installed/detected but all detected targets are disabled in settings, the current message still says no installed AI apps were detected.

This task should only adjust the native popup copy/state for that disabled-target empty state. It must preserve the local-first native popup flow, existing AI handoff behavior, and Copy Prompt / Share fallbacks.

## Scope

### In Scope

- Distinguish between:
  - no AI targets installed/detected, and
  - AI targets installed/detected but hidden by persisted enabled/disabled settings.
- Add concise native copy for the disabled-by-settings empty state.
- Show the disabled-by-settings copy only when settings are available and installed/detected targets are filtered out by settings.
- Keep the existing no-installed-targets copy for true no-installed-target cases and storage-fallback cases.
- Keep Copy Prompt and Share visible and user-triggered after template selection.
- Mirror native source and string/config-plugin changes under `plugins/android/` and `plugins/withPromptActionsAndroid.js` so prebuild remains reproducible.

### Out of Scope

- React Native settings UI changes.
- Settings schema changes or migrations.
- Changing AI target detection package names, package visibility queries, target availability rules, ChatGPT handoff behavior, Claude/Gemini placeholder behavior, copy/share payload behavior, or fallback order.
- Adding new AI targets, deep links, auto-submit, accessibility automation, model/API execution, backend, telemetry, analytics, cloud sync, iOS behavior, or dependencies.
- Changing selected-text parsing, template loading, template rendering, history writes, manifest intent filters, permissions, Gradle files, popup theme, or normal launcher behavior.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/AiTargetDetector.kt`, only if a small helper/API change is needed to compare unfiltered vs filtered targets.
- `android/app/src/main/java/com/promptactions/app/SharedAiTargetSettingsStorage.kt`, only if a small settings-availability helper/API change is needed.
- `android/app/src/main/res/values/strings.xml`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/AiTargetDetector.kt`, only if mirrored from Android source.
- `plugins/android/SharedAiTargetSettingsStorage.kt`, only if mirrored from Android source.
- `plugins/withPromptActionsAndroid.js`, for mirrored string entries.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/NATIVE_POPUP_UX_SPEC.md`.
- `docs/adr/*.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`.
- E2E flows under `e2e/` unless a focused existing flow needs a selector-only update.
- Storage schema/migration files.
- Android Gradle files, app config, manifest intent filters, permissions, package queries, or styles unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/NATIVE_POPUP_UX_SPEC.md` before editing.
- Keep the UI native/Kotlin and local-only. Do not add XML layouts, Compose, assets, dependencies, or React Native bridge calls.
- The safest local MVP behavior is:
  - compute installed/detected AI targets using the existing detector without settings filtering,
  - compute displayed AI targets using existing settings filtering,
  - if displayed targets are empty and unfiltered detected targets are not empty and settings were available, show disabled-by-settings copy,
  - otherwise keep the existing no-installed-AI-targets copy.
- Suggested copy: `AI targets are disabled in settings. Use Copy prompt or Share.`
- Do not persist, log, transmit, or mutate selected text or generated prompts.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] Native popup can distinguish no installed AI targets from installed targets hidden by enabled/disabled settings by code inspection.
- [ ] The no-installed-targets message still appears when no supported AI targets are installed/detected.
- [ ] A disabled-by-settings message appears when settings are available, at least one supported AI target is installed/detected, and all detected targets are disabled/filtered by settings.
- [ ] Copy Prompt and Share remain visible and user-triggered when the disabled-by-settings message is shown.
- [ ] ChatGPT handoff behavior, Claude/Gemini placeholder behavior, empty prompt guards, and generated prompt payload source are unchanged.
- [ ] Native source files, Android strings, `plugins/android/` template files, and plugin string entries stay aligned.
- [ ] No React Native product code, storage schema, manifest intent filters, permissions, package queries, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- Inspect `package.json` first.
- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup copy. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native full app.
- Selected-text entry opens the native popup and template selection reaches the generated-prompt state.
- With no supported AI apps installed/detected, the existing no-installed-targets message appears.
- With a supported AI app installed/detected and disabled in settings, the disabled-by-settings message appears.
- Copy Prompt and Share remain visible and use the full generated prompt.
- Re-enabling the target makes its AI target row visible again when installed/detected.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Incorrect state detection could show settings-related copy when the real issue is no installed AI app; compare unfiltered and filtered detection explicitly.
- Copy changes could overpromise AI execution; keep wording local and fallback-oriented.
- Forgetting to mirror Kotlin or string changes under the config plugin would break native reproducibility.
- Privacy regression if selected text or generated prompts are logged, persisted, transmitted, or handed off without explicit user action; do not add those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

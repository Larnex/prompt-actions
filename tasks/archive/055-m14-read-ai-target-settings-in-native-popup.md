# Task 055: Read AI Target Settings in Native Popup

## Goal

Make the native Android popup respect locally persisted AI handoff target enabled/disabled settings from shared SQLite while preserving safe fallback behavior when settings are missing, unavailable, or corrupt.

## Context

This task belongs to Milestone 14: Native popup settings/storage integration polish. The requested `read-ai-target-settings-in-native-popup` task card did not already exist, so this focused task is generated from `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md`.

Previous work already added React Native-side SQLite settings storage and full-app toggles for ChatGPT, Claude, and Gemini in `tasks/035-m9-add-settings-for-history-and-ai-targets.md`. The native popup currently detects installed AI targets locally through `AiTargetDetector`, but it does not read the persisted `ai_handoff_targets.is_enabled` rows yet.

Preserve the local-first native popup architecture: selected text and generated prompts must remain on-device unless the user explicitly copies, shares, or hands off the prompt.

## Scope

### In Scope

- Add a small native Kotlin shared-settings reader for the existing SQLite `ai_handoff_targets` table.
- Read enabled AI target IDs from `<app files dir>/SQLite/prompt-actions.db` when the database and table are available.
- Filter native popup AI target rows by both:
  - existing local package/app availability detection, and
  - persisted `is_enabled = 1` setting rows.
- Fall back to existing default target detection behavior when the database is missing, the settings table is missing, no readable setting rows exist, or SQLite read fails.
- Keep ChatGPT handoff behavior, Claude/Gemini placeholder behavior, Copy Prompt, and More apps/share behavior unchanged.
- Keep native source and config-plugin template files aligned for reproducibility.
- Add a concise technical-design status update that the native popup now consumes AI target enabled settings.

### Out of Scope

- React Native settings UI changes.
- Settings schema changes or migrations.
- Adding, reordering, renaming, or customizing AI targets.
- Changing AI target package names or Android package visibility queries.
- Implementing Claude/Gemini real handoff behavior.
- Changing ChatGPT handoff fallback order.
- Changing selected-text parsing, template loading, template rendering, history behavior, copy/share payloads, manifest routing, popup theme, or normal launcher behavior.
- Adding dependencies, XML layouts, Compose, backend, telemetry, analytics, model/API execution, auto-submit, accessibility automation, cloud sync, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/AiTargetDetector.kt`.
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/SharedAiTargetSettingsStorage.kt`, if adding a focused Kotlin storage helper.
- `plugins/android/AiTargetDetector.kt`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/SharedAiTargetSettingsStorage.kt`, if adding the helper.
- `plugins/withPromptActionsAndroid.js`, only to include a new mirrored Kotlin template if needed.
- `docs/TECHNICAL_DESIGN.md`, concise status update only.
- This task file, only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `src/features/storage/settingsSqliteStorage.ts`.
- `src/features/storage/settingsStorageTypes.ts`.
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`.
- `plugins/android/SharedTemplateStorage.kt`.
- `android/app/src/main/AndroidManifest.xml`.
- `android/app/src/main/res/values/strings.xml`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/adr/*.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`, except inspection of settings storage contracts.
- E2E flows under `e2e/` unless a focused existing flow needs a selector-only update.
- Android Gradle files, app config, manifest intent filters, permissions, package queries, or styles unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Reuse the existing SQLite contract from React Native settings storage:
  - database: `prompt-actions.db`
  - directory: `<app files dir>/SQLite`
  - table: `ai_handoff_targets`
  - relevant columns: `id`, `is_enabled`, `sort_order`
  - known IDs: `chatgpt`, `claude`, `gemini`
- Keep the Kotlin read best-effort and crash-safe. Runtime SQLite exceptions should return a fallback signal, not crash the popup.
- Treat a missing database/table, empty settings rows, or corrupt rows as “settings unavailable” and keep the existing behavior of showing locally detected installed targets.
- If settings are available, disabled target rows must hide that target even when installed/detected.
- If settings include unknown target IDs, ignore them.
- Do not persist, log, transmit, or mutate selected text or generated prompts.
- Keep checked-in Android source and `plugins/android/` templates aligned; update `plugins/withPromptActionsAndroid.js` if a new Kotlin template file is added.

## Acceptance Criteria

- [ ] Native popup reads `ai_handoff_targets` enabled settings from shared SQLite when available by code inspection.
- [ ] Installed AI target rows are shown only when the target is both locally detected and enabled in persisted settings.
- [ ] Disabling ChatGPT, Claude, or Gemini in persisted settings hides that target row in the native popup even if the app is installed/detected.
- [ ] Missing database, missing settings table, empty settings rows, unreadable/corrupt rows, or SQLite read exceptions fall back to existing installed-target detection behavior without crashing.
- [ ] Unknown target IDs in settings are ignored.
- [ ] ChatGPT handoff behavior, Claude/Gemini placeholder behavior, Copy Prompt, More apps/share, empty prompt guards, and generated prompt payload source are unchanged.
- [ ] Native source files and `plugins/android/` template files stay aligned, and `plugins/withPromptActionsAndroid.js` includes any new Kotlin template.
- [ ] `docs/TECHNICAL_DESIGN.md` concisely documents that native popup AI target rows now respect persisted enabled settings with safe fallback.
- [ ] No React Native product code, storage schema, manifest intent filters, permissions, package queries, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- Inspect `package.json` first.
- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup behavior. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native full app.
- With default settings, selected-text entry opens the native popup and installed AI targets appear after template selection.
- After disabling one AI target in the React Native settings screen, selected-text entry no longer shows that disabled target in the native popup.
- Re-enabling the target makes it visible again when installed/detected.
- If the settings database/table is unavailable on a fresh install, the popup falls back to existing installed-target detection and does not crash.
- Copy Prompt and More apps/share still use the full generated prompt.
- ChatGPT remains explicit user-triggered handoff and never auto-submits.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Storage-read failures could crash the contextual popup; keep reads defensive and fallback-only.
- A settings/filtering bug could hide all handoff targets unexpectedly; Copy Prompt and More apps/share must remain available.
- Native and React Native settings ID contracts can drift; use the existing `chatgpt`, `claude`, and `gemini` IDs exactly.
- Forgetting to mirror Kotlin changes under the config plugin would break native reproducibility.
- Privacy regression if selected text or generated prompts are logged, persisted, transmitted, or handed off without explicit user action; do not add those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

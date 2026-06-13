# Task 058: Harden Native Popup Storage Fallbacks

## Goal

Make native popup shared-storage reads consistently crash-safe and fallback-safe when local SQLite files, tables, columns, or rows are missing, corrupt, or partially readable.

## Context

This task belongs to Milestone 14: Native popup settings/storage integration polish. The requested `harden-native-popup-storage-fallbacks` task card did not already exist, so this focused task is generated from `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and the implemented storage tasks through Task 057.

The native popup already reads popup-enabled templates and enabled AI target settings from shared SQLite and falls back to hardcoded templates / installed-target detection when storage is unavailable. This task should harden those native Kotlin storage adapters around malformed schema and partially corrupt row data without changing product behavior.

Preserve the local-first native popup architecture: selected text and generated prompts must remain on-device unless the user explicitly copies, shares, or hands off the prompt.

## Scope

### In Scope

- Harden native `SharedTemplateStorage` reads so missing columns, malformed column types, corrupt rows, unreadable rows, and SQLite runtime exceptions fall back or skip invalid rows without crashing the popup.
- Harden native `SharedAiTargetSettingsStorage` reads so missing columns, malformed `is_enabled` values, unknown target IDs, corrupt rows, unreadable rows, and SQLite runtime exceptions fall back safely without crashing the popup.
- Preserve the existing fallback semantics:
  - template storage unavailable or no valid enabled templates => hardcoded Kotlin template fallback;
  - AI target settings unavailable or no known readable setting rows => existing installed-target detection fallback;
  - known disabled AI target rows still hide detected targets when settings are otherwise available.
- Keep deterministic template ordering unchanged.
- Keep AI target settings ordering/read behavior unchanged except for safer parsing/fallback.
- Keep native source and config-plugin template files aligned for reproducibility.
- Add concise documentation notes only if needed to clarify hardened fallback behavior.

### Out of Scope

- React Native storage schema changes or migrations.
- React Native product UI changes.
- Adding recovery writes, database repair, reseeding, deletion, reset UI, import/export, or background maintenance.
- Changing default templates, template sort values, AI target package names, target visibility rules, ChatGPT handoff behavior, Claude/Gemini placeholder behavior, copy/share payload behavior, history behavior, selected-text parsing, template rendering, popup visual design, manifest routing, permissions, package queries, Gradle files, dependencies, backend, telemetry, analytics, model/API execution, auto-submit, cloud sync, iOS behavior, secrets, or local environment files.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`.
- `android/app/src/main/java/com/promptactions/app/SharedAiTargetSettingsStorage.kt`.
- `plugins/android/SharedTemplateStorage.kt`.
- `plugins/android/SharedAiTargetSettingsStorage.kt`.
- `docs/TECHNICAL_DESIGN.md`, concise fallback-status update only if needed.
- `e2e/maestro/README.md`, concise validation limitation note only if useful.
- This task file, only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/DefaultPopupTemplates.kt`.
- `android/app/src/main/java/com/promptactions/app/AiTargetDetector.kt`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/DefaultPopupTemplates.kt`.
- `plugins/android/AiTargetDetector.kt`.
- `plugins/withPromptActionsAndroid.js`.
- `src/features/storage/templateSqliteStorage.ts`.
- `src/features/storage/settingsSqliteStorage.ts`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`, except inspection of existing storage contracts.
- Android manifest intent filters, permissions, package queries, styles, Gradle files, app config, package manager files, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Reuse the existing SQLite contract:
  - database: `prompt-actions.db`
  - directory: `<app files dir>/SQLite`
  - template table: `prompt_templates`
  - template columns used natively: `id`, `title`, `body`, `is_enabled_in_popup`, `sort_order`
  - AI settings table: `ai_handoff_targets`
  - AI settings columns used natively: `id`, `is_enabled`, `sort_order`
  - known AI target IDs: `chatgpt`, `claude`, `gemini`
- Prefer small native helper functions for safe cursor column lookup and row parsing if they reduce repeated unsafe `getColumnIndexOrThrow` usage.
- Missing required columns should not crash the popup. For templates, treat the whole storage read as unavailable so the popup uses fallback templates. For AI settings, treat settings as unavailable so the popup uses installed-target detection fallback.
- Invalid individual template rows with blank/unreadable required text should be skipped when possible; if the query itself cannot run safely, fall back.
- Invalid individual AI target rows should be ignored; if no known readable rows remain, return the existing unavailable-settings signal.
- Do not persist, log, transmit, repair, delete, or mutate selected text, generated prompts, templates, settings, or history.
- Keep checked-in Android source and `plugins/android/` templates aligned.
- Existing Maestro native popup flows can validate high-level fallback behavior after app-state clear, but malformed SQLite schema/row cases are best covered by code inspection plus Gradle build unless a practical existing harness is available.

## Acceptance Criteria

- [ ] Missing shared SQLite database still falls back without crashing.
- [ ] Missing `prompt_templates` or `ai_handoff_targets` table still falls back without crashing.
- [ ] Missing required native-read columns in either table still falls back without crashing by code inspection.
- [ ] Malformed template rows with blank/unreadable title or body do not crash the popup; invalid rows are skipped or the storage read falls back safely.
- [ ] Malformed AI settings rows with unknown target IDs or invalid `is_enabled` values do not crash the popup; invalid rows are ignored.
- [ ] AI settings with at least one known readable row still distinguish enabled vs disabled targets, including the all-disabled case from earlier tasks.
- [ ] If no valid popup-enabled templates remain after filtering invalid rows, hardcoded fallback templates are used by the existing popup flow.
- [ ] If no known readable AI settings rows remain, existing installed-target detection fallback is used.
- [ ] Deterministic template ordering, ChatGPT handoff behavior, Claude/Gemini placeholder behavior, Copy Prompt, More apps/share, empty prompt guards, and generated prompt payload source are unchanged.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] No React Native product UI, storage schema, manifest intent filters, permissions, package queries, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- Inspect `package.json` first.
- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup fallback behavior. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native full app.
- Fresh install or cleared app state selected-text entry opens the native popup and shows hardcoded fallback templates.
- Selected-text entry with existing valid shared SQLite templates still shows stored popup-enabled templates in deterministic order.
- Disabling AI targets in settings still hides target rows as before.
- Copy Prompt and Share remain visible after template selection and use the full generated prompt.
- The popup does not crash if local storage is unavailable.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Over-broad catch/fallback logic could hide real storage bugs; keep fallback behavior local to native popup reads and do not mutate storage.
- Incorrect AI settings fallback could show disabled targets or hide all targets unexpectedly; preserve the existing unavailable-settings vs available-empty distinction.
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

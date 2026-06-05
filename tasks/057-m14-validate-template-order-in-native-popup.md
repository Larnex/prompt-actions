# Task 057: Validate Template Order in Native Popup

## Goal

Make the native Android popup template ordering explicitly deterministic and validated against the shared SQLite template order contract.

## Context

This task belongs to Milestone 14: Native popup settings/storage integration polish. The requested `validate-template-order-in-native-popup` task card did not already exist, so this focused task is generated from `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md`.

Previous work connected the native popup to shared SQLite templates and the React Native management surface. The native popup should respect popup-enabled template state and template order from local storage without loading React Native. Current implementation already orders by `sort_order` and title; this task should make that ordering contract explicit, deterministic for ties, mirrored in native reproducibility templates, and covered by the strongest practical validation notes/checks.

Preserve the local-first native popup architecture: selected text and generated prompts must remain on-device unless the user explicitly copies, shares, or hands off the prompt.

## Scope

### In Scope

- Confirm and, if needed, adjust the native SQLite template query so popup-enabled templates are ordered by:
  - `sort_order ASC`, then
  - `title COLLATE NOCASE ASC`, then
  - a stable final tie-breaker such as `id COLLATE NOCASE ASC`.
- Keep fallback hardcoded Kotlin template order unchanged.
- Keep blank/unreadable stored template filtering unchanged.
- Keep native source and config-plugin template files aligned for reproducibility.
- Add or update focused validation documentation/E2E notes only if useful for this ordering behavior.
- Add a concise technical-design status update if the deterministic ordering contract is not already explicit.

### Out of Scope

- React Native reorder UI.
- React Native template editor/management UI changes.
- Storage schema changes or migrations.
- Changing default template seed data, sort order values, template titles, or fallback template bodies.
- Changing selected-text parsing, template rendering, AI handoff behavior, copy/share behavior, history behavior, popup theme/layout, manifest routing, permissions, Gradle files, package queries, dependencies, backend, telemetry, analytics, model/API execution, auto-submit, cloud sync, iOS behavior, secrets, or local environment files.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`.
- `plugins/android/SharedTemplateStorage.kt`.
- `src/features/storage/templateSqliteStorage.ts`, only to align the React Native popup-enabled template read tie-breaker with native order.
- `docs/TECHNICAL_DESIGN.md`, concise status update only if needed.
- `e2e/maestro/README.md`, concise ordering validation note only if useful.
- `e2e/maestro/*.yaml`, only for a focused native popup ordering smoke flow if practical with existing Maestro tooling.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `src/features/storage/templateStorageTypes.ts`.
- `src/features/templates/defaultTemplates.ts`.
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/DefaultPopupTemplates.kt`.
- `plugins/android/DefaultPopupTemplates.kt`.
- `plugins/withPromptActionsAndroid.js`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/adr/*.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`, except the allowed storage query tie-breaker alignment and inspection of existing storage/order contracts.
- Android manifest intent filters, permissions, package queries, styles, Gradle files, app config, package manager files, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Reuse the existing SQLite contract from React Native template storage:
  - database: `prompt-actions.db`
  - directory: `<app files dir>/SQLite`
  - table: `prompt_templates`
  - relevant columns: `id`, `title`, `body`, `is_enabled_in_popup`, `sort_order`
- Native popup ordering should match React Native popup-enabled template reads as closely as possible while adding a deterministic tie-breaker for native display stability.
- Treat missing database/table, empty enabled rows, blank titles/bodies, or SQLite read exceptions as the existing fallback behavior; do not crash.
- Do not persist, log, transmit, or mutate selected text or generated prompts.
- Keep checked-in Android source and `plugins/android/` templates aligned.
- Existing Maestro tooling cannot reliably assert exact relative native row positions without native test IDs. If an ordering E2E flow is impractical, document the adb/manual setup needed and rely on code inspection plus Gradle validation for this task.

## Acceptance Criteria

- [ ] Native popup shared-template reads order popup-enabled templates by `sort_order ASC`, then `title COLLATE NOCASE ASC`, then a stable tie-breaker by code inspection.
- [ ] React Native and native template order contracts remain aligned with the shared SQLite schema.
- [ ] Fallback hardcoded Kotlin template order remains unchanged.
- [ ] Missing database, missing template table, empty enabled rows, blank/unreadable rows, and SQLite read exceptions continue to fall back safely without crashing.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] Documentation or E2E notes concisely explain how native popup template order is validated, including any Maestro limitations.
- [ ] No React Native product UI, storage schema, manifest intent filters, permissions, package queries, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- Inspect `package.json` first.
- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup behavior. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native full app.
- Selected-text entry opens the native popup and shows enabled stored templates in ascending `sort_order` order.
- Templates with the same `sort_order` appear in case-insensitive title order, with stable behavior for equal titles.
- Disabled-in-popup templates are hidden and do not affect visible order.
- Fresh install or missing storage still shows fallback templates in their existing order.
- Selecting any ordered template still generates the expected prompt and keeps Copy Prompt / Share user-triggered.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Order drift between React Native storage reads and native popup reads could confuse users once reorder UI exists.
- Over-validating with brittle Maestro assertions could produce flaky tests; keep automated coverage practical and document manual validation limits.
- Forgetting to mirror Kotlin changes under the config plugin would break native reproducibility.
- Privacy regression if selected text or generated prompts are logged, persisted, transmitted, or handed off without explicit user action; do not add those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

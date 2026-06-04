# Task 050: Add Compact Native Template List Rows

## Goal

Replace the native popup template-picker's plain template buttons with compact native list rows that show a visual affordance, template title, short description, and trailing chevron while preserving existing template selection behavior.

## Context

This task belongs to Milestone 12 from `docs/IMPLEMENTATION_PLAN.md`: Native popup template-picker visual polish. It follows `tasks/049-m12-polish-native-popup-header-and-selected-text-card.md`, which polished the first-state header and selected-text preview card.

The current `ProcessTextPopupActivity.kt` already routes selected-text entry to a Kotlin dialog-style popup, reads SQLite templates with fallback templates, supports bounded selected-text and generated-prompt previews, and exposes copy/share/AI handoff actions after template selection. Preserve those behaviors. This task should only polish the template picker rows; it must not add the `Manage templates` bottom action or redesign the generated-prompt/handoff state.

## Scope

### In Scope

- Replace first-state template `Button` views with tappable compact native rows.
- Each row should include:
  - a small icon/initial tile or local visual affordance
  - template title
  - one-line short description derived locally from the template body or known fallback template content
  - trailing chevron
  - divider/spacing between rows
- Preserve the existing popup-enabled SQLite template loading and hardcoded fallback behavior.
- Preserve existing template tap behavior: selecting a row renders the prompt with the unchanged `selectedText`, reveals generated-prompt preview, AI target state, Copy prompt, and More apps.
- Add or adjust native design constants only as needed for row spacing, colors, typography, divider, and icon tile styling.
- Mirror native source changes under `plugins/android/` so prebuild remains reproducible.

### Out of Scope

- `Manage templates` bottom action or React Native app launch from the popup.
- Generated-prompt/handoff-state visual redesign beyond avoiding regressions caused by replacing template buttons.
- Template loading, SQLite schema, settings, history, copy/share, AI target detection, ChatGPT handoff, React Native product behavior, or storage behavior changes.
- Android manifest/theme/permission/package-query changes unless required by a scoped compile fix.
- E2E flow rewrites.
- Dependency changes.
- Backend, cloud sync, telemetry, analytics, model API execution, auto-submit behavior, iOS, secrets, or local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/NativePopupDesign.kt`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/NativePopupDesign.kt`.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `android/app/src/main/res/values/strings.xml`.
- `plugins/withPromptActionsAndroid.js`.
- `android/app/src/main/AndroidManifest.xml`.
- Other Kotlin helpers under `android/app/src/main/java/com/promptactions/app/`.
- `docs/NATIVE_POPUP_UX_SPEC.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/adr/*.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`.
- E2E flows under `e2e/`.
- Storage schema/migration files.
- Android Gradle files, app config, manifest, permissions, package queries, or style resources unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/NATIVE_POPUP_UX_SPEC.md`, and relevant ADRs before editing.
- Keep the rows fully native/Kotlin and local-only. Do not add image assets, XML layouts, Compose, or dependencies.
- A local helper in `ProcessTextPopupActivity.kt` may build each row to keep the main flow readable.
- Derive descriptions locally from the first meaningful line/sentence of the template body. Do not alter `PopupTemplate` storage schema unless a compile-safe local-only reason emerges.
- The generated description is display-only. Template rendering must continue to use the original template body and original `selectedText`.
- Rows may use a simple first-letter tile, symbol tile, or equivalent local visual affordance. Avoid broad template-category logic not already stored in native popup rows.
- Keep selected text and generated prompts local until explicit Copy prompt, More apps/share, or AI handoff action.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] Template picker rows are compact native tappable rows rather than plain full-width Android `Button` views by code inspection.
- [ ] Each row includes a visual affordance, template title, one-line display description, and trailing chevron by code inspection.
- [ ] Row taps still generate prompts using the original selected text and template body, then reveal the existing generated-prompt preview and handoff actions.
- [ ] Empty selected-text state still does not render template rows or template actions.
- [ ] Template loading from SQLite and fallback templates remain unchanged except for row presentation.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] No React Native product code, storage schema, manifest, permissions, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup polish. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens the native popup with compact template rows.
- Empty selected text does not show template rows.
- Long selected text remains bounded and scrollable above the compact rows.
- Tapping a stored or fallback template row still shows the generated prompt.
- Copy Prompt and More apps remain user-triggered.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Replacing `Button` views could accidentally remove clickability, focus behavior, or generated-prompt reveal behavior.
- Description derivation could imply behavior changes if it mutates template bodies; keep it display-only.
- Compact row layout could make long titles overflow or hide the chevron.
- Forgetting to mirror Kotlin changes under `plugins/android/` would break native reproducibility.
- Privacy regression if selected text logging/transmission is introduced; do not add logging, backend, telemetry, or model API behavior.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

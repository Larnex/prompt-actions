# Task 051: Add Manage Templates Button From Popup

## Goal

Add a native `Manage templates` bottom action to the Android selected-text popup that opens the React Native full app management surface, while preserving the existing native popup template-picker and generated-prompt behavior.

## Context

This task belongs to Milestone 12 from `docs/IMPLEMENTATION_PLAN.md`: Native popup template-picker visual polish. It follows `tasks/050-m12-add-compact-native-template-list-rows.md`, which replaced plain template buttons with compact rows.

The native popup is intentionally Kotlin-first for selected-text workflow speed. The full React Native app remains the management surface for templates, settings, and history. The UX spec requires a bottom `Manage templates` action from the popup; that action should leave selected text local and open the full app without mutating templates or launching AI/share/copy behavior.

## Scope

### In Scope

- Add a `Manage templates` action at the bottom of the native popup template-picker state.
- Keep the action visible for both non-empty and empty selected-text popup states.
- Open the full React Native app through the existing `MainActivity` launcher/full-app surface.
- Finish/dismiss the popup after launching the full app so the selected-text popup does not remain stacked above it.
- Add or adjust local native design constants for the bottom action styling/spacing as needed.
- Add required Android string resources and config-plugin string entries.
- Mirror native source changes under `plugins/android/` so prebuild remains reproducible.

### Out of Scope

- Adding a new React Native route, deep-link route, navigation library, or template-management-specific screen targeting.
- Changing React Native template management UI or storage behavior.
- Changing selected-text parsing, SQLite template loading, fallback templates, template rendering, generated-prompt state, copy/share, AI handoff, package queries, manifest intent filters, or permissions.
- Adding history writes from the native popup.
- E2E flow rewrites unless a focused existing flow needs a selector-only update.
- Dependency changes.
- Backend, cloud sync, telemetry, analytics, model API execution, auto-submit behavior, iOS, secrets, or local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/NativePopupDesign.kt`.
- `android/app/src/main/res/values/strings.xml`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/NativePopupDesign.kt`.
- `plugins/withPromptActionsAndroid.js`.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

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
- E2E flows under `e2e/` unless a focused existing flow needs a selector-only update.
- Storage schema/migration files.
- Android Gradle files, app config, manifest intent filters, permissions, package queries, or styles unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/NATIVE_POPUP_UX_SPEC.md`, and relevant ADRs before editing.
- Keep the button native/Kotlin and local-only. Do not add XML layouts, Compose, assets, dependencies, or React Native bridge calls.
- Use an explicit intent to `MainActivity` or the equivalent existing full-app launcher surface; do not send selected text as an extra.
- Do not deep-link to a new route in this task. The existing full app already contains template management, and this task should not broaden into React Native navigation work.
- Prefer safe launch flags that reuse/open the full app without preserving stale popup state. After calling `startActivity`, call `finish()` on the popup.
- Keep selected text and generated prompts local until explicit Copy prompt, More apps/share, or AI handoff action. `Manage templates` must not copy, share, persist, or transmit selected text.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] A `Manage templates` action is visible at the bottom of the native popup by code inspection.
- [ ] The action is available even when selected text is empty/blank.
- [ ] Tapping the action opens `MainActivity` / the React Native full app and dismisses the popup.
- [ ] The action does not pass selected text, generated prompt text, or template data to `MainActivity`.
- [ ] Existing template row taps still generate prompts and reveal the generated-prompt preview and handoff actions.
- [ ] Existing SQLite template loading and fallback template behavior remain unchanged.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] No React Native product code, storage schema, manifest intent filters, permissions, package queries, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup action. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens the native popup and shows `Manage templates` at the bottom.
- Empty selected text still shows `Manage templates`.
- Tapping `Manage templates` opens the full React Native app and dismisses the popup.
- Returning to selected-text entry still opens the native popup with current selected text.
- Template row selection, Copy Prompt, and More apps remain user-triggered and unchanged.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Launching the full app from the popup could accidentally route through process-text or preserve stale selected text if extras are passed; do not pass selected text extras.
- Forgetting to call `finish()` could leave the popup stacked above the full app.
- Placing the action only inside the non-empty selected-text branch would make it unavailable from the empty state.
- Forgetting to mirror Kotlin/plugin string changes would break native reproducibility.
- Privacy regression if selected text is copied, shared, persisted, logged, or transmitted by the management action; do not add those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 052: Polish Native Generated Prompt Preview State

## Goal

Polish the native Android popup state shown after a template is selected so the generated prompt feels clearly ready for handoff, with a bounded scrollable preview and stable local actions, while preserving existing prompt generation, copy/share, and AI handoff behavior.

## Context

This task belongs to Milestone 13 from `docs/IMPLEMENTATION_PLAN.md`: Generated prompt and handoff state polish. It follows `tasks/051-m12-add-manage-templates-button-from-popup.md`, which added the `Manage templates` bottom action to the template-picker state.

The native popup already receives selected text through `ACTION_PROCESS_TEXT`, reads enabled templates from SQLite with hardcoded fallbacks, renders prompts with Kotlin `{{selection}}` replacement, and exposes copy/share/AI handoff actions. The UX spec now calls for the second state to clearly show that the prompt is ready, keep long generated prompts bounded and scrollable, and keep handoff actions reachable.

## Scope

### In Scope

- Polish the generated-prompt state header/title/subtitle so it clearly communicates that the prompt is ready.
- Style the generated prompt preview as a distinct bounded card that preserves the full generated prompt and remains scrollable for long prompts.
- Keep generated-prompt preview content sourced from the existing rendered prompt string, not from displayed/truncated text.
- Keep existing AI target rows/buttons available after template selection without changing target detection or handoff logic.
- Keep `Copy Prompt` and `More apps` / share actions available and visually stable in the generated-prompt state.
- Add or adjust native design constants only as needed for generated-prompt-state spacing, colors, typography-like sizes, card styling, and action layout.
- Mirror native source changes under `plugins/android/` so prebuild remains reproducible.

### Out of Scope

- Changing template picker state, selected-text parsing, SQLite template loading, fallback templates, template rendering semantics, AI target detection, ChatGPT/Claude/Gemini handoff behavior, share/copy payload behavior, Android manifest intent filters, permissions, package queries, or normal launcher behavior.
- Adding back navigation behavior beyond preserving existing Back/dismiss behavior; that is planned for a later task.
- Adding new AI targets, reading AI target settings from SQLite, or changing enabled-target rules.
- Adding history writes from the native popup.
- Changing React Native product code, template management UI, storage schema, or app navigation.
- E2E flow rewrites unless a focused existing flow needs a selector-only update.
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
- E2E flows under `e2e/` unless a focused existing flow needs a selector-only update.
- Storage schema/migration files.
- Android Gradle files, app config, manifest intent filters, permissions, package queries, or styles unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/NATIVE_POPUP_UX_SPEC.md`, and relevant ADRs before editing.
- Keep the UI native/Kotlin and local-only. Do not add XML layouts, Compose, assets, dependencies, or React Native bridge calls.
- Prefer small local helper functions in `ProcessTextPopupActivity.kt` if they make the generated-prompt state easier to read.
- The generated prompt preview may be visually styled, but must not mutate, truncate, normalize, persist, log, copy, share, or hand off a different string than the existing generated prompt.
- Keep selected text and generated prompts local until explicit Copy Prompt, More apps/share, or AI handoff action.
- Do not change target-specific handoff behavior in this task; installed/enabled AI target polish is planned separately.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] After template selection, the native popup code renders a clearly labeled generated-prompt state rather than reusing only the first-state picker hierarchy.
- [ ] The generated prompt preview is a distinct bounded, scrollable card by code inspection.
- [ ] Long generated prompts keep handoff actions reachable by code inspection.
- [ ] The full generated prompt string remains the source for Copy Prompt, More apps/share, and AI handoff actions.
- [ ] Existing AI target detection and handoff behavior are unchanged.
- [ ] Existing template loading from SQLite and fallback templates are unchanged.
- [ ] Existing empty selected-text behavior and template-picker behavior are not changed beyond unavoidable shared styling constants.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] No React Native product code, storage schema, manifest, permissions, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup polish. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens the native popup with the existing template-picker state.
- Tapping a stored or fallback template transitions to a clear generated-prompt preview state.
- A long generated prompt remains scrollable and does not hide Copy Prompt, More apps, or installed AI target actions.
- Copy Prompt copies the full generated prompt.
- More apps/share receives the full generated prompt.
- AI target actions remain explicit user-triggered handoff actions and never auto-submit.
- Empty selected text still shows the empty state and does not show template actions.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Styling the preview could accidentally use truncated display text for copy/share/handoff; keep the original generated prompt string as the action payload.
- Increasing preview height could push copy/share/AI actions out of reach for long prompts; keep the preview bounded.
- Refactoring the second state could accidentally change template loading, rendering, or target detection; keep behavior changes visual only.
- Forgetting to mirror Kotlin changes under `plugins/android/` would break native reproducibility.
- Privacy regression if selected text or generated prompts are logged, persisted, transmitted, or handed off without explicit user action; do not add those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

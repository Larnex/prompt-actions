# Task 054: Polish Native Copy Share Bottom Actions

## Goal

Polish the native Android generated-prompt state's bottom fallback actions so `Copy prompt` and `Share` are visually stable, clearly user-triggered, and remain reachable after template selection.

## Context

This task belongs to Milestone 13 from `docs/IMPLEMENTATION_PLAN.md`: Generated prompt and handoff state polish. It follows `tasks/053-m13-polish-native-ai-target-picker-state.md`, which made installed AI targets render as explicit handoff rows/cards.

The native popup already renders a generated-prompt state, detects AI targets locally, guards empty prompts, copies the full generated prompt, and opens Android's share chooser through the existing More apps action. The UX spec calls for the generated-prompt state to keep `Copy Prompt` and `Share` as stable bottom actions.

## Scope

### In Scope

- Restyle or reposition the generated-prompt state's `Copy prompt` and share fallback actions as a stable bottom action area after template selection.
- Rename the visible share fallback from `More apps` to `Share` if needed to match the UX spec, while preserving the existing Android chooser/share implementation.
- Keep both bottom actions visible after template selection regardless of installed AI target availability.
- Keep copy/share actions guarded for empty generated prompts.
- Keep the full `currentGeneratedPrompt` string as the only payload source for both actions.
- Add or adjust native design constants only as needed for bottom action spacing, colors, typography-like sizes, and shapes.
- Add or adjust Android string resources only for bottom action labels or local feedback wording.
- Mirror native source, string, and config-plugin changes under `plugins/android/` / `plugins/withPromptActionsAndroid.js` so prebuild remains reproducible.

### Out of Scope

- Changing selected-text parsing, template loading, fallback templates, template rendering semantics, generated prompt text, AI target detection, AI target row visibility, ChatGPT handoff behavior, Claude/Gemini placeholder behavior, fallback order, manifest intent filters, permissions, package queries, Gradle files, React Native product code, storage schema, history writes, or normal launcher behavior.
- Adding new AI targets, reading AI target settings from SQLite, deep links, auto-submit, accessibility automation, model/API execution, backend, telemetry, analytics, cloud sync, or iOS behavior.
- Adding dependencies, XML layouts, Compose, assets, or broad Activity refactors.
- E2E flow rewrites unless a focused existing native-popup flow needs a selector-only label update.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/NativePopupDesign.kt`.
- `android/app/src/main/res/values/strings.xml`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/NativePopupDesign.kt`.
- `plugins/withPromptActionsAndroid.js`.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `android/app/src/main/java/com/promptactions/app/AiTargetDetector.kt`.
- `android/app/src/main/AndroidManifest.xml`.
- Other Kotlin helpers under `android/app/src/main/java/com/promptactions/app/`.
- `docs/NATIVE_POPUP_UX_SPEC.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/adr/*.md`.
- `package.json`.
- `e2e/maestro/` only for a focused selector/label update if required.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`.
- Storage schema/migration files.
- Android Gradle files, app config, manifest intent filters, permissions, package queries, or styles unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/NATIVE_POPUP_UX_SPEC.md`, and relevant ADRs before editing.
- Keep the UI native/Kotlin and local-only. Do not add XML layouts, Compose, assets, dependencies, or React Native bridge calls.
- Prefer a small local helper such as `createBottomActionButton(...)` or `createBottomActionBar(...)` if it keeps copy/share styling consistent without a broad Activity rewrite.
- `Copy prompt` should remain a direct clipboard action after explicit user tap.
- `Share` should keep using Android's chooser/share flow after explicit user tap. Do not send prompts automatically.
- The bottom actions may be visually separated from AI target rows, but must remain in the generated-prompt state and reachable for long generated prompts.
- Do not persist, log, transmit, or mutate selected text or generated prompts in this task.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] After template selection, `Copy prompt` and `Share` render as a visually stable bottom action area by code inspection.
- [ ] `Copy prompt` and `Share` remain visible after template selection when installed AI targets are available.
- [ ] `Copy prompt` and `Share` remain visible after template selection when no AI targets are detected.
- [ ] Copy/share actions remain user-triggered and guarded for empty generated prompts.
- [ ] The full generated prompt string remains the source for both copy and share payloads.
- [ ] Existing AI target detection, AI target rows, ChatGPT handoff, Claude/Gemini placeholder behavior, template loading, and template rendering behavior are unchanged.
- [ ] Native source files and `plugins/android/` template files stay aligned, and plugin string entries mirror Android strings.
- [ ] No React Native product code, storage schema, manifest intent filters, permissions, package queries, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup polish. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens the native popup and template selection reaches the generated-prompt state.
- `Copy prompt` and `Share` are visible as stable bottom actions when AI targets are detected.
- `Copy prompt` and `Share` are visible as stable bottom actions when no AI targets are detected.
- A long generated prompt remains scrollable and does not hide the bottom actions.
- `Copy prompt` copies the full generated prompt.
- `Share` opens Android's chooser with the full generated prompt.
- No copy/share/handoff action auto-submits or sends selected text without an explicit tap.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Visual polish could accidentally make fallback actions less reachable; keep bottom actions stable in the generated-prompt state.
- Renaming `More apps` to `Share` could require focused e2e selector updates if flows assert the old label.
- Styling could accidentally use truncated display text for copy/share payloads; keep `currentGeneratedPrompt` as the action source.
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

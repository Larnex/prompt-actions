# Task 053: Polish Native AI Target Picker State

## Goal

Polish the AI target picker area in the native Android generated-prompt popup state so installed AI targets read as explicit, local user handoff actions, with Copy Prompt and More apps remaining stable fallbacks.

## Context

This task belongs to Milestone 13 from `docs/IMPLEMENTATION_PLAN.md`: Generated prompt and handoff state polish. It follows `tasks/052-m13-polish-native-generated-prompt-preview-state.md`, which made the generated prompt preview state clear and bounded.

The native popup already detects installed ChatGPT, Claude, and Gemini targets locally, shows target buttons only when detected, guards empty generated prompts, and keeps copy/share fallbacks. The UX spec calls for installed/enabled AI targets to be displayed as explicit user actions in the generated-prompt state, without auto-submit or backend/model calls.

## Scope

### In Scope

- Replace or restyle the generated-prompt state's AI target buttons as clearer native target rows/cards with title, short fallback/status description, and a visual affordance.
- Keep AI target rows visible only for targets detected by the existing local `AiTargetDetector` logic.
- Keep the no-installed-AI-targets message when no detected targets are available.
- Keep `Copy Prompt` and `More apps` available as fallback actions after template selection.
- Keep ChatGPT handoff behavior, Claude/Gemini placeholder behavior, and empty prompt guards unchanged.
- Add or adjust native design constants only as needed for AI target row/card spacing, typography-like sizes, colors, and shape.
- Add or adjust Android string resources only for target-row descriptions/status labels.
- Mirror native source and string/config-plugin changes under `plugins/android/` / `plugins/withPromptActionsAndroid.js` so prebuild remains reproducible.

### Out of Scope

- Changing AI target detection package names, package visibility queries, target availability rules, ChatGPT handoff implementation, Claude/Gemini placeholder behavior, copy/share payload behavior, or fallback order.
- Reading enabled AI target settings from SQLite; that is planned for `tasks/056-read-ai-target-settings-in-native-popup.md`.
- Adding new AI targets, deep links, auto-submit, accessibility automation, model/API execution, backend, telemetry, analytics, or cloud sync.
- Changing selected-text parsing, template loading, fallback templates, template rendering semantics, generated prompt string, history writes, storage schema, manifest intent filters, permissions, Gradle files, React Native product code, or normal launcher behavior.
- Adding dependencies, XML layouts, Compose, assets, or broad refactors.
- E2E flow rewrites unless a focused existing native-popup flow needs a selector-only update.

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
- `plugins/android/AiTargetDetector.kt`.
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
- Prefer a small local helper such as `createAiTargetRow(...)` if it keeps row styling consistent and avoids broad Activity refactors.
- Target rows should communicate that each handoff is user-triggered and may use copy/open or placeholder fallback behavior; do not imply automatic AI execution.
- Keep `currentGeneratedPrompt` as the payload source for AI target rows, Copy Prompt, and More apps. Do not use display/truncated text as a payload.
- Do not persist, log, transmit, or mutate selected text or generated prompts in this task.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] After template selection, installed AI targets render as explicit native target rows/cards rather than plain generic buttons by code inspection.
- [ ] Each rendered AI target row includes a target label and a short local/fallback status description by code inspection.
- [ ] AI target rows are still shown only when the existing detector reports that target as available.
- [ ] The no-installed-AI-targets message still appears when no targets are detected.
- [ ] ChatGPT handoff behavior, Claude/Gemini placeholder behavior, and empty prompt guards are unchanged.
- [ ] Copy Prompt and More apps/share remain visible and user-triggered after template selection.
- [ ] The full generated prompt string remains the source for AI handoff, Copy Prompt, and More apps/share actions.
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
- Installed AI targets appear as clear target rows with descriptions.
- When no AI targets are installed/detected, the no-targets fallback message appears and Copy Prompt / More apps remain available.
- Tapping ChatGPT remains an explicit user-triggered handoff and never auto-submits.
- Claude/Gemini still use the existing placeholder behavior when detected.
- Copy Prompt copies the full generated prompt.
- More apps/share receives the full generated prompt.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Visual polish could accidentally change target detection or handoff logic; keep detector and handoff behavior unchanged.
- Descriptions could overpromise AI prefill/execution; wording must preserve explicit user handoff and fallback limitations.
- Styling target rows could make copy/share fallbacks less reachable; keep fallbacks visible and stable.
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

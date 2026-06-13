# Task 062: Add Native Popup Generated-State Back Navigation

## Goal

Add a safe way to return from the generated-prompt/handoff state back to the template-picker state in the native popup, using both Android Back and a visible native back affordance.

## Context

This task belongs to Milestone 16 from `docs/IMPLEMENTATION_PLAN.md`: Native popup remaining visual and navigation gap closure. It follows task 061, which tightens popup sizing and text card backgrounds.

The native popup currently transitions from template selection to generated-prompt/handoff state, but the user cannot return to the template list without dismissing and reopening the popup. The UX should support reconsidering template choice while keeping selected text local and preserving existing copy/share/AI handoff behavior.

## Scope

### In Scope

- Track native popup UI state locally enough to distinguish template-picker/empty state from generated-prompt state.
- Add Android Back behavior:
  - from generated-prompt state, return to template-picker state;
  - from template-picker or empty state, preserve existing dismiss behavior.
- Add a visible native back affordance in the generated-prompt state header or generated-state title area.
- When returning to template picker:
  - show selected-text preview again;
  - show template heading/list again;
  - show `Manage templates` again;
  - hide generated-prompt preview, AI target rows/message, and Copy Prompt/More apps actions;
  - clear or ignore current generated prompt so actions cannot use stale prompt state while hidden.
- Preserve selected text exactly for subsequent template selection.
- Preserve existing template row tap behavior after navigating back.
- Mirror native source changes under `plugins/android/` so Expo prebuild reproducibility remains intact.

### Out of Scope

- Changing template loading, storage schema, template rendering semantics, selected-text parsing, AI target detection/settings, ChatGPT/Claude/Gemini behavior, copy/share payload behavior, or Android manifest intent filters.
- Adding history writes from the native popup.
- Changing React Native product UI, navigation, dependencies, backend, telemetry, analytics, model/API execution, cloud sync, auto-submit behavior, iOS behavior, secrets, or local environment files.
- Implementing multi-step navigation frameworks or broad Activity refactors beyond the local popup-state behavior needed for this task.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/NativePopupDesign.kt` if a small back-affordance styling constant is needed.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/NativePopupDesign.kt` if changed in Android source.
- `android/app/src/main/res/values/strings.xml` if a new accessible/text label is needed.
- `plugins/withPromptActionsAndroid.js` if a string resource is added/changed and must be mirrored by prebuild.
- `e2e/maestro/native-popup-m16-polish.yaml` for focused generated-state back-navigation smoke coverage.
- `e2e/maestro/README.md` if the native popup smoke coverage description or setup commands need to mention this task.
- This task file only if a checklist note needs correction or to resolve validation-scope conflicts before product implementation.

Inspect only unless a scoped compile/reproducibility fix is required:

- `docs/NATIVE_POPUP_UX_SPEC.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`.
- Android manifest, Gradle files, app config, dependency files, lockfiles, storage schema/migration files, backend, telemetry, analytics, model/API code, secrets, or local environment files unless a compile-only fix is required and explicitly explained.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/NATIVE_POPUP_UX_SPEC.md` before editing.
- Keep state local to `ProcessTextPopupActivity` unless a small helper is clearly safer.
- Prefer a small function such as `showTemplatePickerState()` / `showGeneratedPromptState(...)` if it reduces duplicated visibility toggles.
- Do not persist selected text or generated prompt while implementing navigation.
- Do not pass selected text or generated prompt to React Native when returning between popup steps.
- Guard hidden copy/share/AI controls against stale prompt use by clearing `currentGeneratedPrompt` or ensuring actions are hidden and ignored after returning.
- Keep selected text and generated prompts local until explicit Copy Prompt, More apps/share, or AI handoff action.
- Keep checked-in Android source and `plugins/android/` templates aligned. If strings are added or renamed in Android resources, update `plugins/withPromptActionsAndroid.js` accordingly.

## Acceptance Criteria

- [ ] Android Back from generated-prompt state returns to the template-picker state instead of dismissing the popup by code inspection.
- [ ] Android Back from template-picker or empty state preserves existing dismiss behavior.
- [ ] Generated-prompt state includes a visible native back affordance by code inspection.
- [ ] Back affordance tap returns to the template-picker state.
- [ ] Returning to template picker restores selected-text preview, template heading/list, and `Manage templates` visibility.
- [ ] Returning to template picker hides generated-prompt preview, AI target rows/message, Copy Prompt, and More apps actions.
- [ ] Hidden handoff actions cannot act on a stale generated prompt after returning to template picker.
- [ ] Selecting another template after navigating back generates a prompt from the original selected text and newly selected template body.
- [ ] Empty selected-text state remains safe and dismisses on Back.
- [ ] Existing template loading, prompt rendering, copy/share, AI handoff, and `Manage templates` launch behavior are unchanged except for back navigation.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] Focused native popup Maestro coverage asserts visible-back and Android Back behavior from generated state when an Android runtime is available.
- [ ] No React Native product code, storage schema, manifest, permissions, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `npm run lint` if `plugins/withPromptActionsAndroid.js` changes.
- `npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml` if an Android emulator/device with the development build is available, after launching `ProcessTextPopupActivity` with the documented adb process-text command.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this behavior-changing native popup task. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens the native popup template-picker state.
- Tapping a stored or fallback template transitions to generated-prompt state.
- Visible back affordance returns to the template-picker state.
- Android Back from generated-prompt state returns to the template-picker state.
- Selecting a different template after going back generates the correct new prompt from the same selected text.
- Android Back from template-picker state dismisses the popup.
- Empty selected-text state still dismisses on Back and does not show template actions.
- Copy Prompt, More apps, and AI handoff remain explicit user-triggered actions after selecting a template again.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Visibility toggles could leave stale generated prompt actions reachable after returning to picker.
- Back handling could accidentally prevent normal popup dismissal from the first state.
- Refactoring generated-state code could alter copy/share/AI payloads; keep behavior visual/state-only.
- Forgetting to mirror Kotlin/plugin string changes would break native reproducibility.
- Privacy regression if selected text or generated prompts are persisted, logged, or passed to React Native while navigating; do not add those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

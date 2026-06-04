# Task 049: Polish Native Popup Header and Selected Text Card

## Goal

Polish the native popup template-picker header and selected-text preview so the first popup state matches the intended hierarchy from the native popup UX spec: icon, `Prompt Actions`, subtitle, and a visually distinct bounded selected-text card.

## Context

This task belongs to Milestone 12 from `docs/IMPLEMENTATION_PLAN.md`: Native popup template-picker visual polish. It follows `tasks/048-m12-add-native-popup-design-system-constants.md`, which introduced `NativePopupDesign` constants and native config-plugin source copying.

The current `ProcessTextPopupActivity.kt` already routes selected-text entry to a Kotlin dialog-style popup, reads SQLite templates with fallback templates, supports bounded selected-text and generated-prompt previews, and exposes copy/share/AI handoff actions after template selection. Preserve those behaviors. This task should only polish the first-state header and selected-text card, not implement compact template rows or the `Manage templates` button.

## Scope

### In Scope

- Update the native popup header from the current centered title/message into a simple header area with:
  - a small local app/action icon or icon tile
  - title text `Prompt Actions`
  - subtitle text `Choose a prompt template` when selected text exists
  - empty-state subtitle/message when selected text is missing or blank
- Restyle the selected-text preview as a visually distinct card using existing/new `NativePopupDesign` constants.
- Preserve selected-text line breaks and the existing bounded scroll behavior for long selected text.
- Add or adjust Android string resources only for the polished header/subtitle labels.
- Mirror native source and string/config-plugin changes under `plugins/android/` and `plugins/withPromptActionsAndroid.js` when needed so prebuild remains reproducible.

### Out of Scope

- Compact native template list row UI, row icons, descriptions, chevrons, or dividers.
- `Manage templates` bottom action or React Native app launch from the popup.
- Generated-prompt/handoff-state redesign beyond avoiding regressions caused by header/card changes.
- Template loading, SQLite schema, template rendering, copy/share, AI target detection, ChatGPT handoff, history, settings, or React Native product behavior changes.
- Android manifest/theme/permission/package-query changes unless required by a scoped compile fix.
- E2E flow rewrites.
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
- E2E flows under `e2e/`.
- Storage schema/migration files.
- Android Gradle files, app config, manifest, permissions, package queries, or style resources unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/NATIVE_POPUP_UX_SPEC.md`, and relevant ADRs before editing.
- Use the existing `NativePopupDesign` helper from task 048; add narrowly named constants there only when needed for header/card polish.
- Keep the header fully native/Kotlin and local-only. A lightweight text/emoji/icon tile or simple drawable-backed `TextView` is acceptable; do not add image assets or dependencies.
- The selected-text card should remain a `BoundedHeightScrollView` or equivalent with the same source `selectedText` used for template rendering. Do not truncate or mutate the actual selected text used by `PromptTemplateRenderer`.
- For empty selected text, keep template actions hidden and show a concise no-selected-text message in the polished header/body. Do not crash or show stale selected text.
- Preserve privacy: selected text and generated prompts remain local until explicit Copy Prompt, More apps/share, or AI handoff action.
- Keep checked-in Android source and `plugins/android/` templates aligned. If strings are added or renamed in `android/app/src/main/res/values/strings.xml`, update `PROCESS_TEXT_STRINGS` in `plugins/withPromptActionsAndroid.js`.

## Acceptance Criteria

- [ ] Native popup first state shows a header with an app/action visual affordance, title `Prompt Actions`, and selected-text subtitle `Choose a prompt template` by code inspection.
- [ ] Empty selected-text state still shows a concise no-selected-text message and does not render template actions.
- [ ] Selected text appears inside a visually distinct card/container with bounded scroll behavior preserved for long text.
- [ ] Template loading, template selection, generated prompt rendering, copy/share actions, and AI handoff behavior are unchanged by code inspection except for layout surrounding the selected-text first state.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] Config-plugin string/source behavior remains aligned with any native string/source changes.
- [ ] No React Native product code, storage schema, manifest, permissions, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `npm run lint` because config-plugin JavaScript may change.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup polish. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens the native popup with the polished header.
- Empty selected text shows the polished no-selected-text state without template actions.
- Long selected text remains bounded and scrollable in the selected-text card.
- Selecting a fallback or stored template still shows the generated prompt.
- Copy Prompt and More apps remain user-triggered.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Header polish could accidentally remove or duplicate the existing template heading.
- Selected-text card styling could break nested scrolling or make long text hide template actions.
- String changes could drift between checked-in Android resources and the config plugin.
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

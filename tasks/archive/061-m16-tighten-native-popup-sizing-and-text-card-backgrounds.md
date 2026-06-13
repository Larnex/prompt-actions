# Task 061: Tighten Native Popup Sizing and Text Card Backgrounds

## Goal

Make the native popup feel slightly smaller and closer to the reference design by tuning dialog dimensions, padding, and selected/generated text card backgrounds while preserving popup behavior.

## Context

This task belongs to Milestone 16 from `docs/IMPLEMENTATION_PLAN.md`: Native popup remaining visual and navigation gap closure. It follows task 060, which adds deterministic template icons and a bounded internal template-list scroll area.

The reference design in `docs/assets/native-popup-template-picker-design.png` shows a compact contextual card with soft blue-tinted text preview surfaces. The current popup already has working selected-text entry, shared-template loading, generated-prompt preview, AI targets, copy/share actions, and `Manage templates`. This task should only tune sizing and visual surfaces.

## Scope

### In Scope

- Slightly reduce native popup visual footprint by tuning dialog max width, screen-width fraction, container padding, and/or relevant vertical spacing.
- Restyle selected-text preview card background/stroke to a softer highlighted surface closer to the reference design.
- Restyle generated-prompt preview card background/stroke consistently with the selected-text card while keeping it clearly distinct.
- Adjust text-card padding/radius/elevation constants only as needed for the smaller popup target.
- Preserve bounded selected-text and generated-prompt scroll behavior.
- Preserve full selected text and full generated prompt as the source for rendering, copy, share, and AI handoff.
- Mirror native source changes under `plugins/android/` so Expo prebuild reproducibility remains intact.

### Out of Scope

- Adding template icons or scrollable template-list structure if task 060 has not done it.
- Adding generated-state back navigation; that is task 062.
- Changing selected-text parsing, template loading, SQLite schema, template order/filtering, prompt rendering, AI target detection, copy/share payloads, ChatGPT handoff behavior, or `Manage templates` behavior.
- Changing Android manifest/theme/permission/package-query files unless required by a scoped compile fix.
- Changing React Native product code, E2E flows, dependencies, backend, telemetry, analytics, model/API execution, cloud sync, auto-submit behavior, iOS behavior, secrets, or local environment files.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/NativePopupDesign.kt`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/NativePopupDesign.kt`.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `docs/NATIVE_POPUP_UX_SPEC.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`.
- Android manifest, Gradle files, app config, dependency files, lockfiles, storage schema/migration files, E2E flows, backend, telemetry, analytics, model/API code, secrets, or local environment files unless a compile-only fix is required and explicitly explained.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/NATIVE_POPUP_UX_SPEC.md` before editing.
- Prefer small constant changes in `NativePopupDesign` over structural layout rewrites.
- Keep the popup slightly smaller, not cramped. Avoid changes that make long selected text, template list, generated prompt, or bottom actions unreachable.
- Do not truncate, normalize, persist, log, copy, share, or hand off a different string than the existing selected/generated prompt string.
- Keep selected text and generated prompts local until explicit Copy Prompt, More apps/share, or AI handoff action.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] Dialog sizing and/or container padding constants are tuned to make the popup slightly smaller by code inspection.
- [ ] Selected-text card background/stroke uses a softer highlighted style by code inspection.
- [ ] Generated-prompt card background/stroke uses a polished card style by code inspection.
- [ ] Selected-text preview remains bounded and scrollable for long text.
- [ ] Generated-prompt preview remains bounded and scrollable for long prompts.
- [ ] Full selected text remains the source for template rendering.
- [ ] Full generated prompt remains the source for Copy Prompt, More apps/share, and AI handoff actions.
- [ ] Existing template loading, prompt rendering, copy/share, AI handoff, and `Manage templates` behavior are unchanged except for visual sizing/styling.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] No React Native product code, storage schema, manifest, permissions, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup polish. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens a slightly smaller native popup.
- Selected-text card background matches the softer highlighted design intent.
- Long selected text remains bounded and scrollable.
- Tapping a stored or fallback template row still shows the generated prompt.
- Generated prompt card uses the polished background and remains scrollable for long prompts.
- Copy Prompt, More apps, and AI target rows remain reachable and user-triggered.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Reducing dialog size too much could make actions unreachable or nested scrolling awkward.
- Visual constants could accidentally change dp/sp semantics.
- Styling the generated card must not switch action payloads to displayed/truncated text.
- Forgetting to mirror Kotlin changes under `plugins/android/` would break native reproducibility.
- Privacy regression if selected text or generated prompts are logged, persisted, or transmitted; do not add those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

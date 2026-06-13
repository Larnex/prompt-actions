# Task 060: Add Native Popup Template Icons and Scrollable List

## Goal

Close the remaining first-state native popup picker gaps by replacing first-letter template tiles with deterministic local icons for known default templates, a generic icon for custom templates, and a bounded scrollable template-list area.

## Context

This task belongs to Milestone 16 from `docs/IMPLEMENTATION_PLAN.md`: Native popup remaining visual and navigation gap closure. It follows the initial native popup polish path through tasks 048-054, storage/settings polish through tasks 055-058, and the React Native management audit in task 059.

The reference design in `docs/assets/native-popup-template-picker-design.png` shows template rows with meaningful icon tiles and a list that remains contained inside the popup. The current popup already uses compact rows, shared SQLite templates with Kotlin fallback templates, selected-text preview bounding, generated-prompt preview, copy/share actions, AI target detection, and the `Manage templates` action. Preserve those behaviors.

## Scope

### In Scope

- Add deterministic native icon text/symbol choices for known default/fallback template identities such as summarize, simple terms/explain, critique, translate, study notes, coding/explain code, and similar built-in titles or IDs.
- Use a generic local icon for user/custom templates or unrecognized template IDs/titles.
- Keep icons as native text/vector-like local affordances inside existing row tiles; do not add image assets or dependencies.
- Make the template rows live inside a bounded `ScrollView` or equivalent internal scroll container so long template sets scroll within the popup.
- Keep `Manage templates` outside the scrolling template-list area so it remains reachable.
- Preserve row tap behavior: selecting a row renders the prompt from the original template body and selected text, then reveals the existing generated-prompt/handoff state.
- Add or adjust `NativePopupDesign` constants only for icon text, list max height/screen fraction, row divider/spacing, or scroll-list styling as needed.
- Mirror native source changes under `plugins/android/` so Expo prebuild reproducibility remains intact.

### Out of Scope

- Changing template storage schema, template IDs, default React Native template data, SQLite loading order, fallback behavior, or template rendering semantics.
- Adding image assets, XML layouts, Compose, dependencies, backend, telemetry, analytics, model/API execution, cloud sync, auto-submit behavior, iOS behavior, or secrets.
- Changing selected-text preview behavior beyond layout needed to keep the list reachable.
- Changing generated-prompt state layout, AI target behavior, copy/share payloads, ChatGPT handoff behavior, or back navigation.
- Changing React Native product UI or Maestro flows.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/NativePopupDesign.kt`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/NativePopupDesign.kt`.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `android/app/src/main/java/com/promptactions/app/DefaultPopupTemplates.kt`.
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`.
- `plugins/android/DefaultPopupTemplates.kt`.
- `docs/NATIVE_POPUP_UX_SPEC.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`.
- Storage schema/migration files.
- Android manifest, Gradle files, app config, dependency files, lockfiles, E2E flows, backend, telemetry, analytics, model/API code, secrets, or local environment files unless a compile-only fix is required and explicitly explained.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/NATIVE_POPUP_UX_SPEC.md` before editing.
- Keep the icon mapping local and deterministic. Prefer matching by stable known default IDs where available, then normalized title keywords, with a generic fallback for custom/user templates.
- Do not mutate template objects or infer behavior from the icon; the icon is display-only.
- The template-list scroll container must not truncate or mutate the actual template body used for prompt rendering.
- Ensure nested scrolling does not prevent selected-text preview scrolling where long selected text is present.
- Keep selected text and generated prompts local until explicit Copy Prompt, More apps/share, or AI handoff action.
- Keep checked-in Android source and `plugins/android/` templates aligned.

## Acceptance Criteria

- [ ] Known default/fallback template rows use deterministic local icons rather than title first letters by code inspection.
- [ ] Custom/unrecognized templates use a generic local icon by code inspection.
- [ ] Icon choice is display-only and does not alter template storage, order, rendering, copy/share, or AI handoff behavior.
- [ ] Template rows are contained in a bounded internal scroll area when selected text exists.
- [ ] `Manage templates` remains outside the template-list scroll area and reachable.
- [ ] Empty selected-text state still does not render template rows and still shows `Manage templates`.
- [ ] Row taps still generate prompts from the original selected text and template body.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] No React Native product code, storage schema, manifest, permissions, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

Manual Android validation is recommended for this user-visible native popup polish. If an emulator/device is available, verify and report:

- Normal launcher opens the React Native app.
- Selected-text entry opens the native popup with deterministic template icons.
- Stored/custom templates show the generic custom icon.
- A long template list scrolls inside the popup and keeps `Manage templates` reachable.
- Long selected text remains bounded and scrollable.
- Tapping a stored or fallback template row still shows the generated prompt.
- Copy Prompt and More apps remain user-triggered.

If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Icon matching by title could become brittle; prefer stable IDs and conservative keyword matching.
- Nested scroll containers could make selected-text or template-list scrolling feel stuck.
- Placing `Manage templates` inside the scroll area could make it hard to reach.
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

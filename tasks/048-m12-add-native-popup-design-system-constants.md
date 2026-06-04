# Task 048: Add Native Popup Design System Constants

## Goal

Introduce a small Kotlin design constants helper for the native popup so upcoming visual-polish tasks can reuse consistent spacing, colors, typography sizes, radii, elevation, dialog width, and preview dimensions without changing popup behavior yet.

## Context

This task belongs to Milestone 12 from `docs/IMPLEMENTATION_PLAN.md`: Native popup template-picker visual polish. It follows the Milestone 11 audit/refactor/cleanup path through `tasks/045-m11-audit-native-popup-polish-and-refactor-scope.md`, `tasks/046-m11-refactor-native-popup-state-and-helpers.md`, and `tasks/047-m11-clean-up-stale-process-text-spike-code.md`.

The popup UI is currently built programmatically in `ProcessTextPopupActivity.kt` with many inline numeric values. `docs/NATIVE_POPUP_UX_SPEC.md` defines the next visual target, but this task should only centralize existing local UI values and prepare named constants. Preserve the current native selected-text behavior, SQLite template loading, copy/share/AI handoff guards, and Expo config-plugin reproducibility path.

## Scope

### In Scope

- Add a focused Kotlin helper/object for native popup design constants.
- Move existing popup spacing, text sizes, corner radii, elevation, dialog width/dim, preview max-height, and color values from `ProcessTextPopupActivity.kt` into named constants.
- Update `ProcessTextPopupActivity.kt` to use those constants without intentionally changing user-visible behavior.
- Mirror the new/changed Kotlin source under `plugins/android/`.
- Update `plugins/withPromptActionsAndroid.js` so the new Kotlin helper is copied during prebuild.
- Keep checked-in native source and plugin templates aligned.

### Out of Scope

- Visual redesign to match the reference image.
- Header/layout restructuring, compact row UI, icons, chevrons, or `Manage templates` behavior.
- Product behavior changes for template selection, generated prompt state, copy/share, AI handoff, empty state, or long-text scrolling.
- Storage schema, settings, history, template CRUD, or AI target behavior changes.
- React Native TypeScript implementation changes.
- Android manifest/theme/permission/package-query changes.
- E2E flow rewrites.
- Dependency changes.
- Backend, cloud sync, telemetry, analytics, model API execution, auto-submit behavior, iOS, secrets, or local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/NativePopupDesign.kt` or similarly focused new Kotlin helper.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/android/NativePopupDesign.kt` or matching new Kotlin helper template.
- `plugins/withPromptActionsAndroid.js`.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/reproducibility fix is required:

- `android/app/src/main/AndroidManifest.xml`.
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`.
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
- Android manifest, resources, Gradle files, app config, or style resources unless required by a scoped compilation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/NATIVE_POPUP_UX_SPEC.md`, and relevant ADRs before editing.
- Keep this as a behavior-preserving preparation task. Do not attempt to match the reference design yet.
- Prefer an `internal object` in the existing Kotlin package, for example `NativePopupDesign`, with named values for:
  - spacing/padding values currently expressed in dp
  - corner radius values currently expressed in dp
  - text sizes currently expressed in sp-like `TextView.textSize` floats
  - elevation value currently expressed in dp
  - preview max heights and screen fractions
  - dialog max width, width fraction, and dim amount
  - current popup colors such as white and preview background
- If useful, include tiny conversion helpers such as `dp(density: Float): Int`, but keep Android `Context`/`Resources` dependencies out of the design object unless necessary.
- Preserve current numeric values unless a compile-safe naming extraction requires a trivial equivalent representation.
- Keep privacy unchanged: selected text and generated prompts remain local until explicit Copy Prompt, More apps/share, or AI handoff action.
- If a new Kotlin helper file is introduced, update `plugins/withPromptActionsAndroid.js` so prebuild copies it.
- Mirror Android source changes to plugin templates in the same task.

## Acceptance Criteria

- [ ] Native popup design values used by `ProcessTextPopupActivity.kt` are centralized in a focused Kotlin helper/object instead of being mostly inline magic numbers.
- [ ] Existing selected-text preview and generated-prompt preview max-height values and screen fractions are preserved by name.
- [ ] Existing dialog width, dim amount, container padding, corner radii, elevation, text sizes, and preview background color are preserved by name.
- [ ] `ProcessTextPopupActivity.kt` uses the design constants without changing template loading, prompt rendering, copy/share, AI handoff, empty-state, or long-text guard behavior by code inspection.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] The config plugin copies the new Kotlin design helper during prebuild.
- [ ] No React Native product code, storage schema, manifest, permissions, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`.
- `cd android && ./gradlew :app:assembleDebug`.
- `npm run lint` because `plugins/withPromptActionsAndroid.js` changes.
- `git diff --check`.

## Manual Test Checklist

- No manual Android device/emulator test is required if this behavior-preserving constants extraction passes native build validation.
- If manual Android testing is actually performed, verify and report:
  - normal launcher opens the React Native app
  - selected-text entry opens the native popup
  - empty selected text shows the empty state
  - long selected text remains bounded and scrollable
  - selecting a fallback or stored template shows the generated prompt
  - Copy Prompt and More apps remain user-triggered
- If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Renaming numeric values could accidentally change dp/sp semantics or preview bounds.
- Forgetting to mirror the helper under `plugins/android/` or config-plugin copy list would break native reproducibility.
- A supposedly visual-only extraction could accidentally alter handoff or template-selection behavior if too much code is moved.
- Privacy regression if selected text logging/transmission is introduced; do not add any logging, backend, telemetry, or model API behavior.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

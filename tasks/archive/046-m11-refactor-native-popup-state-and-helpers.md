# Task 046: Refactor Native Popup State and Helpers

## Goal

Extract small behavior-preserving native popup state and helper boundaries so future visual polish can edit `ProcessTextPopupActivity` with less risk.

## Context

This task belongs to Milestone 11 from `docs/IMPLEMENTATION_PLAN.md`: setup, audit, and native-popup refactor safety. It follows `tasks/045-m11-audit-native-popup-polish-and-refactor-scope.md` and uses `docs/NATIVE_POPUP_REFACTOR_AUDIT.md` as the source of refactor boundaries.

The native selected-text flow currently routes to `ProcessTextPopupActivity.kt`, with matching Expo config-plugin templates under `plugins/android/`. The Activity works, but it mixes process-text state, fallback templates, prompt rendering, AI target metadata/detection, UI construction, and handoff actions in one large file.

Preserve:

- Android-first native popup selected-text flow.
- React Native full app as the normal launcher and management/history/settings surface.
- SQLite-first template loading with hardcoded fallback templates.
- Local-first privacy guarantees.
- Existing native reproducibility path through checked-in Android files and `plugins/` templates.

## Scope

### In Scope

- Extract process-text state parsing into a small focused Kotlin helper.
- Extract native `{{selection}}` prompt rendering into a small focused Kotlin helper.
- Extract fallback popup template definitions into a small focused Kotlin helper/provider.
- Extract AI target IDs, package metadata, and package-manager detection into a small focused Kotlin helper.
- Update `ProcessTextPopupActivity.kt` to use those helpers without changing user-visible behavior.
- Mirror all new or changed Kotlin files under `plugins/android/`.
- Update `plugins/withPromptActionsAndroid.js` only as needed to copy any new Kotlin helper templates during prebuild.
- Keep native source and plugin templates aligned.

### Out of Scope

- Visual redesign or layout polish.
- Product behavior changes.
- New AI target behavior for Claude/Gemini.
- New direct handoff behavior or undocumented deep links.
- Template CRUD or settings changes.
- History writes from the native popup.
- React Native TypeScript implementation changes.
- Native manifest/theme/strings changes unless required by compilation.
- Storage schema or `SharedTemplateStorage.kt` behavior changes.
- Dependency changes.
- E2E flow changes unless validation reveals a small existing flow must be updated.
- Backend, cloud sync, telemetry, analytics, model API execution, auto-submit behavior, iOS, secrets, or local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- New focused helper files under `android/app/src/main/java/com/promptactions/app/`, for example:
  - `ProcessTextState.kt`.
  - `PromptTemplateRenderer.kt`.
  - `DefaultPopupTemplates.kt`.
  - `AiTargetDetector.kt`.
- Matching new/changed helper templates under `plugins/android/`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- `plugins/withPromptActionsAndroid.js` if new Kotlin helper files need to be copied.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compilation fix is required:

- `android/app/src/main/AndroidManifest.xml`.
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`.
- `plugins/android/SharedTemplateStorage.kt`.
- `docs/NATIVE_POPUP_REFACTOR_AUDIT.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/adr/*.md`.
- `package.json`.

## Forbidden Files

- React Native product files under `src/`, `app/`, or `App.tsx`.
- E2E flows under `e2e/`, unless the implementation breaks an existing scoped validation path and the fix is explicitly explained.
- Storage schema/migration files.
- Android manifest, resources, Gradle files, or app config unless required by a scoped helper-copy or compile fix.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/NATIVE_POPUP_REFACTOR_AUDIT.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and relevant ADRs before editing.
- Keep this a refactor-only task. The popup should look and behave the same after the change.
- Prefer `internal` Kotlin helpers in the same package over broad public APIs.
- Keep helper boundaries small and boring:
  - state parser: `Intent? -> ProcessTextState`.
  - renderer: exact replacement of every `{{selection}}` occurrence.
  - default templates: same three fallback template IDs, titles, and bodies.
  - AI target detector: same package names and same `canLaunchPackage || canShareToPackage` logic.
- Do not move copy/share/ChatGPT handoff actions unless doing so is necessary for a clean compile; they depend on Activity context and should remain behavior-preserving.
- If new Kotlin helper files are introduced, update `plugins/withPromptActionsAndroid.js` so prebuild copies them from `plugins/android/` into generated Android source.
- Mirror Android source changes to the plugin templates in the same task.
- Preserve privacy: selected text and generated prompts remain local until explicit Copy Prompt, More apps/share, or AI handoff action.
- Preserve guards for blank generated prompts.
- Do not add Android permissions or broaden package queries.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity.kt` no longer owns hardcoded fallback template definitions directly.
- [ ] `ProcessTextPopupActivity.kt` uses a focused helper for process-text state parsing.
- [ ] `ProcessTextPopupActivity.kt` uses a focused helper for `{{selection}}` prompt rendering.
- [ ] AI target package metadata and detection are extracted from the Activity without changing detected target behavior.
- [ ] The same three hardcoded fallback templates remain available when SQLite has no enabled popup templates.
- [ ] Copy, More apps/share, ChatGPT, Claude placeholder, Gemini placeholder, empty-selection, and blank-generated-prompt guard behavior remain unchanged by code inspection.
- [ ] Native source files and `plugins/android/` template files stay aligned.
- [ ] If new Kotlin helper files are added, the config plugin copies them during prebuild.
- [ ] No React Native product code, storage schema, dependencies, backend, telemetry, model API, auto-submit, iOS, or secret/local environment files are changed.

## Commands To Run

- `npx expo config --type prebuild`
- `cd android && ./gradlew :app:assembleDebug`
- `npm run lint` if `plugins/withPromptActionsAndroid.js` changes.
- `git diff --check`

## Manual Test Checklist

- No manual Android device/emulator test is required for this refactor-only task if the native build passes.
- If manual Android testing is actually performed, verify and report:
  - normal launcher opens the React Native app
  - selected-text entry opens the native popup
  - empty selected text shows the empty state
  - selecting a fallback or stored template shows the generated prompt
  - Copy Prompt and More apps remain user-triggered
  - ChatGPT handoff remains copy/direct-share/open fallback only
- If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Helper extraction could accidentally change fallback template text or ordering.
- Plugin-template drift could make native prebuild output differ from checked-in Android source.
- Moving Activity-context-dependent handoff logic too far could introduce lifecycle or context bugs.
- AI target detection changes could hide or show different buttons.
- Refactor-only scope creep could delay visual polish or change product behavior unintentionally.
- Privacy regression if selected text is logged, sent, or handed off without explicit user action.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

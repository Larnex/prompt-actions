# Native Popup Refactor Audit

Date: 2026-06-04

## Purpose

This audit scopes the next native-popup refactor before visual polish work begins. It is based on current repository inspection only; no Android runtime, emulator, source-app, or Maestro validation was run for this audit.

## Current Routing Baseline

- `android/app/src/main/AndroidManifest.xml` registers `.ProcessTextPopupActivity` as the exported `android.intent.action.PROCESS_TEXT` / `text/plain` target with label `@string/process_text_action_name`.
- `.ProcessTextPopupActivity` uses `@style/Theme.App.ProcessTextPopup`, is excluded from recents, uses `noHistory`, and is portrait-only.
- `.MainActivity` remains the normal `MAIN` / `LAUNCHER` Activity and React Native host.
- `.MainActivity` also retains historical `ACTION_PROCESS_TEXT` handling code, but the manifest no longer routes selected-text intents there.
- `app.json` registers the local `./plugins/withPromptActionsAndroid` config plugin for Android reproducibility.

## Current Popup Responsibilities

`ProcessTextPopupActivity.kt` is currently a single Activity that owns many concerns:

- Activity lifecycle and dialog-window configuration.
- Process-text intent parsing from `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY`.
- Empty-selection state selection.
- Hardcoded fallback template definitions.
- Shared SQLite template loading through `SharedTemplateStorage(this)`.
- Native `{{selection}}` template rendering.
- Programmatic native view construction for:
  - container/background styling
  - title and selected-text status message
  - bounded selected-text preview
  - template buttons
  - bounded generated-prompt preview
  - AI target section
  - copy/share/handoff buttons
- Current generated-prompt state.
- Installed AI target detection for ChatGPT, Claude, and Gemini.
- Copy Prompt clipboard action.
- More apps/share chooser action.
- ChatGPT copy/direct-share/open fallback handoff.
- Claude/Gemini placeholder feedback.
- Back dismissal and nested-scroll touch handling.

This concentration is workable for the MVP but risky for visual polish because state, UI construction, template rendering, and handoff behavior are interleaved.

## Shared Storage Coupling

`SharedTemplateStorage.kt` is already a reasonable helper boundary:

- It defines `PopupTemplate`.
- It reads `<filesDir>/SQLite/prompt-actions.db`.
- It checks for the `prompt_templates` table.
- It reads enabled popup templates ordered by `sort_order ASC, title COLLATE NOCASE ASC`.
- It skips blank title/body rows.
- It returns `emptyList()` on missing database, missing table, or read failures so the Activity can fall back safely.

Refactor work should keep this file small and storage-focused. Do not move view or handoff logic into storage.

## Safe Refactor Seams

Recommended next refactor task should stay behavior-preserving and small. Good candidates:

1. Extract process-text and prompt state helpers inside `ProcessTextPopupActivity.kt` or a new focused Kotlin helper file:
   - `ProcessTextState`
   - generated-prompt visibility state decisions
   - `renderTemplate(body, selectedText)`
2. Extract fallback template definitions into a small local provider/helper:
   - keep the same three fallback templates and bodies
   - keep SQLite-first then fallback behavior unchanged
3. Extract AI target detection metadata:
   - package names
   - `AiTargetId`
   - `AiTarget` list
   - detection helpers that use `PackageManager`
4. Extract explicit handoff guards and actions only if the resulting helper remains Activity-context-aware and does not change user-visible behavior.
5. Introduce small UI factory helpers only after state/template seams are separated:
   - bounded preview creation
   - full-width button creation
   - section heading creation

Avoid in the next refactor:

- A broad rewrite to RecyclerView/Compose/XML layouts.
- Visual redesign or design constants beyond names needed for extraction.
- New dependencies.
- Settings consumption by the native popup.
- History writes from native popup actions.
- New AI target behavior for Claude/Gemini.

## Stale Process-Text Spike Code Disposition

| File | Classification | Rationale |
| --- | --- | --- |
| `MainActivity.kt` process-text handling | Defer removal | It is superseded by manifest routing to `ProcessTextPopupActivity`, but still acts as historical/fallback spike code and feeds the React Native handoff module if a future explicit fallback routes selected text back to the full app. Removal should be a separate cleanup task after confirming React Native no longer uses the module. |
| `ProcessTextHandoffModule.kt` | Defer removal | The native module exposes the old React Native selected-text handoff shape. It may still be referenced by React Native debug/full-app code. Remove only in the planned stale-spike cleanup task after checking TypeScript imports/usages and native package registration. |
| `ProcessTextHandoffPackage.kt` | Defer removal | It exists solely to register `ProcessTextHandoffModule`. It should be removed together with the module, not independently. |
| `MainApplication.kt` manual package registration | Defer removal | This registration is still required while `ProcessTextHandoffPackage` exists. Remove only as part of the same scoped cleanup. |

No stale spike code should be removed during the next behavior-preserving popup refactor unless that task explicitly expands to the cleanup task.

## Native Source and Plugin Template Drift

Current checked-in native source and plugin templates are in sync by byte comparison:

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt` matches `plugins/android/ProcessTextPopupActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt` matches `plugins/android/SharedTemplateStorage.kt`.

Drift risk remains high for future native popup work because `plugins/withPromptActionsAndroid.js` copies only these two Kotlin template files into generated Android projects. Any future changes to those files must update both locations unless a future task changes the reproducibility strategy.

If a refactor introduces new Kotlin helper files, the config plugin must also copy those new helper files, or the refactor will not survive prebuild/regeneration.

## Privacy and Scope Guardrails

Future refactors must preserve these guarantees:

- Selected text remains on-device until explicit Copy Prompt, More apps/share, or AI handoff action.
- Template rendering remains local Kotlin string replacement.
- No backend, telemetry, analytics, model API, cloud sync, accessibility automation, or auto-submit behavior is introduced.
- Copy/share/handoff actions remain guarded for blank generated prompts.
- Claude/Gemini behavior should remain placeholder-only until a scoped task implements safe handoff.
- React Native remains the management/history/settings surface; the native popup should not become template CRUD.

## Recommended Next Refactor Task Scope

Suggested next task: `tasks/046-refactor-native-popup-state-and-helpers.md`.

Recommended allowed implementation files:

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `plugins/android/ProcessTextPopupActivity.kt`.
- If new helpers are introduced:
  - `android/app/src/main/java/com/promptactions/app/<FocusedHelper>.kt`.
  - `plugins/android/<FocusedHelper>.kt`.
  - `plugins/withPromptActionsAndroid.js` to copy the new helper templates.

Recommended out-of-scope files for the next refactor:

- React Native TypeScript implementation files.
- `SharedTemplateStorage.kt`, unless only type visibility/package placement is needed by a helper extraction.
- E2E flows.
- Dependencies and lockfiles.

Recommended validation commands for the next refactor:

- `npx expo config --type prebuild` if plugin templates or copied Kotlin file list change.
- `cd android && ./gradlew :app:assembleDebug` for any Kotlin/native change.
- `npm run typecheck` only if TypeScript/config typing changes.
- `npm run lint` if JavaScript plugin code changes.
- `git diff --check`.

Recommended inspection checks for the next refactor:

- Manifest still routes `ACTION_PROCESS_TEXT` to `.ProcessTextPopupActivity`.
- `.MainActivity` remains the launcher.
- Native source and plugin templates remain aligned.
- No new Android permissions or broad package queries are added.

## Manual Testing Status

Manual Android selected-text behavior was not revalidated for this audit. Existing manual and baseline records remain in `docs/MANUAL_TEST_RESULTS.md`.

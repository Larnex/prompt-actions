# Task 047: Clean Up Stale Process Text Spike Code

## Goal

Remove the superseded React Native/MainActivity process-text handoff spike now that Android selected-text entry routes to the native Kotlin popup.

## Context

This task belongs to Milestone 11 from `docs/IMPLEMENTATION_PLAN.md`: setup, audit, and native-popup refactor safety. It follows `tasks/045-m11-audit-native-popup-polish-and-refactor-scope.md` and `tasks/046-m11-refactor-native-popup-state-and-helpers.md`.

`docs/NATIVE_POPUP_REFACTOR_AUDIT.md` classified the old `MainActivity` process-text handling, `ProcessTextHandoffModule.kt`, `ProcessTextHandoffPackage.kt`, and `MainApplication.kt` manual package registration as stale/deferred cleanup. The manifest now routes `ACTION_PROCESS_TEXT` to `ProcessTextPopupActivity`, and the config plugin only preserves the native popup Kotlin files.

Preserve:

- `.ProcessTextPopupActivity` as the only `ACTION_PROCESS_TEXT` target.
- `.MainActivity` as the normal React Native launcher/deep-link host.
- The native popup selected-text flow, local-first privacy, SQLite template loading, and copy/share/AI handoff guards.
- React Native full app management surfaces for templates, history, and settings.

## Scope

### In Scope

- Remove obsolete `MainActivity` process-text intent parsing and handoff calls.
- Remove `ProcessTextHandoffModule.kt` and `ProcessTextHandoffPackage.kt` from checked-in Android source.
- Remove `ProcessTextHandoffPackage()` manual registration from `MainApplication.kt`.
- Remove the React Native process-text native-module wrapper/hook/types if they are no longer used after the native cleanup.
- Update `App.tsx` so the full React Native app no longer depends on selected-text handoff state from the old native module.
- Update user-facing debug-shell copy in `App.tsx` only as needed to avoid claiming React Native receives selected-text handoff.
- Update docs that explicitly describe the stale spike code as still present.
- Keep native source and config-plugin generated-source expectations aligned.

### Out of Scope

- Native popup visual redesign or layout polish.
- Changes to `ProcessTextPopupActivity.kt` behavior.
- Changes to shared template/history/settings storage schema or migrations.
- New process-text fallback route into the React Native app.
- New AI target behavior, direct handoff behavior, undocumented deep links, or auto-submit behavior.
- Template CRUD feature changes.
- E2E flow rewrites unless validation reveals a small selector/copy update is required.
- Dependency changes.
- Backend, cloud sync, telemetry, analytics, model API execution, iOS, secrets, or local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/MainActivity.kt`.
- `android/app/src/main/java/com/promptactions/app/MainApplication.kt`.
- `android/app/src/main/java/com/promptactions/app/ProcessTextHandoffModule.kt`.
- `android/app/src/main/java/com/promptactions/app/ProcessTextHandoffPackage.kt`.
- `App.tsx`.
- `src/features/processText/`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/RELEASE_READINESS.md`.
- `docs/NATIVE_POPUP_REFACTOR_AUDIT.md`.
- This task file only if a checklist note needs correction.

Inspect only unless a scoped compile/doc cross-reference fix is required:

- `android/app/src/main/AndroidManifest.xml`.
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- `plugins/withPromptActionsAndroid.js`.
- `plugins/android/`.
- `e2e/maestro/`.
- `package.json`.

## Forbidden Files

- `ProcessTextPopupActivity.kt` and matching `plugins/android/ProcessTextPopupActivity.kt`, except inspection only.
- `SharedTemplateStorage.kt` and matching `plugins/android/SharedTemplateStorage.kt`.
- Storage schema/migration files.
- Android manifest, resources, Gradle files, app config, plugin source/templates, or E2E flows unless required by a scoped validation fix and explicitly explained.
- `package.json`, lockfiles, dependency config, secrets, token files, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/NATIVE_POPUP_REFACTOR_AUDIT.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and relevant ADRs before editing.
- This is cleanup, not a behavior pivot. Android selected-text entry must continue to avoid the React Native shell and route only to `ProcessTextPopupActivity`.
- Keep `MainActivity` as a plain Expo/React Native launcher/deep-link host.
- After removing the native module/package, remove TypeScript wrappers/hooks only if no remaining code imports them.
- The full React Native app may continue to support local source-text entry for prompt preview/history workflows.
- Update copy that says the React Native debug shell receives Android selected text; selected-text reception now belongs to the native popup.
- Preserve privacy: selected text must not be logged, sent to a backend, or handed off except through existing explicit native popup actions.
- Do not add Android permissions, package queries, dependencies, or plugin templates.

## Acceptance Criteria

- [ ] `AndroidManifest.xml` still registers `ACTION_PROCESS_TEXT` only on `.ProcessTextPopupActivity`, not `.MainActivity`.
- [ ] `MainActivity.kt` no longer imports `Intent` or reads `Intent.ACTION_PROCESS_TEXT` / `Intent.EXTRA_PROCESS_TEXT`.
- [ ] `ProcessTextHandoffModule.kt` and `ProcessTextHandoffPackage.kt` are removed from checked-in Android source.
- [ ] `MainApplication.kt` no longer manually registers `ProcessTextHandoffPackage()`.
- [ ] React Native code no longer imports or calls the removed `ProcessTextHandoff` native module.
- [ ] The full React Native app still supports local source-text prompt generation and existing template/history/settings management by code inspection and TypeScript validation.
- [ ] Docs no longer describe the stale MainActivity/native-module handoff spike as still present.
- [ ] Native popup source/plugin templates are not changed by this cleanup.
- [ ] No dependencies, backend, telemetry, model API, auto-submit, iOS, secret, or local environment files are changed.

## Commands To Run

- `npm run typecheck`.
- `npm run lint`.
- `cd android && ./gradlew :app:assembleDebug`.
- `git diff --check`.

## Manual Test Checklist

- No manual Android device/emulator test is required if TypeScript, lint, and native build pass.
- If manual Android testing is actually performed, verify and report:
  - normal launcher opens the React Native full app
  - selected-text entry opens the native popup, not the React Native app
  - empty selected text shows the native popup empty state
  - selecting a fallback or stored template shows the native generated prompt
  - Copy Prompt and More apps remain user-triggered
- If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Removing the native module while a TypeScript import remains would break the React Native app.
- Accidentally changing `ProcessTextPopupActivity` or plugin templates could broaden scope and risk selected-text behavior.
- Docs could become inconsistent if they still mention the removed spike code as active.
- Android build could fail if `MainApplication.kt` or generated package imports are left stale.
- Privacy regression if cleanup accidentally routes selected text back into the full React Native app or logs it.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

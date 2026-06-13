# Task 042: Add Native Android Config Plugin Reproducibility

## Goal

Research current Expo config-plugin guidance and implement a local Android-only config plugin plus guarded validation notes so the native `ACTION_PROCESS_TEXT` popup integration can be reproduced during future Expo prebuild/regeneration work.

## Context

This belongs to Milestone 10: Portfolio Documentation and Release Readiness. Task 041 documented that native Android changes are currently checked in directly and identified a config-plugin/regeneration workflow as the next reproducibility gap.

Research findings from Expo docs:

- Config plugins are referenced from the app config `plugins` array and run during Expo prebuild/CNG.
- Android manifest, strings, and styles should use mod plugins such as `withAndroidManifest`, `withStringsXml`, and `withAndroidStyles` from `expo/config-plugins`.
- Source-file copying requires a file-system mod such as an Android dangerous mod and should be treated carefully.
- Plugin validation should avoid destructive `expo prebuild --clean` in the main working tree.

Preserve:

- Android-first MVP scope.
- Native Kotlin `ProcessTextPopupActivity` as the selected-text target.
- React Native `MainActivity` as the launcher/full-app host.
- Local-first privacy and user-mediated copy/share/AI handoff.
- Existing checked-in native Android files.

## Scope

### In Scope

- Add a local Android-only Expo config plugin for Prompt Actions native popup reproducibility.
- Register the plugin in app config.
- Make the plugin reproduce or enforce:
  - `ACTION_PROCESS_TEXT` manifest Activity routing to `.ProcessTextPopupActivity`.
  - narrow AI target package visibility queries.
  - process-text strings.
  - popup dialog style.
  - Kotlin source templates for the popup and shared-template storage.
- Add or update documentation with the guarded regeneration workflow and plugin limitations.
- Run non-destructive validation that proves the plugin loads and the current project still passes relevant checks.

### Out of Scope

- Running destructive `expo prebuild --clean` in the main working tree.
- Removing checked-in native Android files.
- Changing native popup product behavior.
- Changing React Native product behavior.
- Adding iOS support.
- Adding dependencies unless absolutely required by current Expo docs.
- Adding backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, secrets, or local environment changes.
- Fully automating a clean prebuild comparison in CI.

## Allowed Files

- `app.json` or `app.config.*`, inspect first and choose the smallest change.
- `plugins/`, new local config-plugin files and native templates.
- `docs/RELEASE_READINESS.md`.
- `README.md`, only if needed for a concise link/status adjustment.
- `tasks/042-m10-add-native-android-config-plugin-reproducibility.md`.

## Forbidden Files

- `android/` implementation files, except for inspection and copying their current content into plugin templates.
- `src/`.
- `App.tsx`.
- `e2e/`.
- `package.json` and `package-lock.json`, except for inspection unless validation proves a script-only change is needed.
- `ios/`.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `README.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/RELEASE_READINESS.md`, `docs/DEBUGGING.md`, relevant ADRs, `e2e/maestro/README.md`, and `package.json` before editing.
- Use current Expo docs for config-plugin APIs before implementation.
- Prefer a JavaScript CommonJS plugin so no new TypeScript runtime dependency is needed.
- Keep the plugin Android-only.
- Do not remove the checked-in `android/` project in this task.
- The plugin should be idempotent where practical: avoid duplicate manifest activities, duplicate query package entries, duplicate string rows, and duplicate style rows.
- If source templates are copied from current Kotlin files, document that future native code changes must update both checked-in Android files and plugin templates until a stronger generation workflow exists.
- Non-destructive validation may use `npx expo config --type prebuild` and normal project checks, but must not run destructive prebuild in the main working tree.

## Acceptance Criteria

- [ ] A local Expo config plugin is added and registered in app config.
- [ ] The plugin handles Android manifest process-text routing and AI package visibility queries.
- [ ] The plugin handles required Android strings and popup style resources.
- [ ] The plugin includes or references Kotlin source templates needed for native popup reproducibility.
- [ ] Documentation explains how to use/validate the plugin safely and states remaining limitations.
- [ ] No checked-in native Android implementation files are modified.
- [ ] No backend, telemetry, cloud sync, model API, auto-submit, iOS behavior, dependency, or product behavior change is added.
- [ ] Non-destructive validation commands pass or any inability to run is documented.

## Commands To Run

- Inspect `package.json` first.
- `npx expo config --type prebuild`
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `git diff --check`

## Manual Test Checklist

- No device/emulator manual testing is required for this docs/plugin reproducibility task.
- Do not claim manual Android validation unless actually performed.
- Manually review plugin output intent against current native files and documentation.

## Risks

- Config plugin source templates can drift from checked-in Android source files.
- Dangerous file-copy mods are less robust than generated native modules; keep them scoped and documented.
- Registering the plugin in app config could affect future prebuild output; validate plugin loading non-destructively.
- A config plugin does not prove source-app `ACTION_PROCESS_TEXT` exposure; manual Android validation remains required.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

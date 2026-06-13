# Task 066: Update Native Popup Manual Test Results

## Goal

Update the native popup manual validation record so Milestone 18 has a current, honest Android runtime status for the polished selected-text flow.

## Context

This task belongs to Milestone 18 from `docs/IMPLEMENTATION_PLAN.md`: Native popup manual validation and demo readiness. It follows the Milestone 16 native popup polish work and the Milestone 17 React Native management UI cleanup/E2E maintenance tasks.

The project already has `docs/MANUAL_TEST_RESULTS.md` with older baseline and native popup records. This task should add a new dated validation section rather than rewriting history. The native Kotlin popup remains the Android selected-text flow, and the React Native app remains the management surface.

## Scope

### In Scope

- Inspect existing manual results and E2E documentation for the current native popup validation pattern.
- Run or attempt the strongest feasible local validation for the polished native popup flow.
- Record a new dated section in `docs/MANUAL_TEST_RESULTS.md` with:
  - device/emulator identity
  - Android version/API level
  - build/runtime type
  - commands actually run
  - source-app/manual status when applicable
  - direct `ACTION_PROCESS_TEXT`/Maestro status when applicable
  - pass/fail notes and known gaps
- Preserve prior manual test history and clearly separate new results from older records.
- Keep claims limited to validation that was actually performed.

### Out of Scope

- Product behavior changes.
- Native Android/Kotlin, React Native UI, storage, settings, template CRUD, history, or AI handoff implementation changes.
- Adding new E2E flows unless an existing documented flow is broken only by stale documentation in this task.
- Screenshots, demo docs, README updates, release readiness docs, or architecture docs.
- Backend, cloud sync, telemetry, analytics, OpenAI/model API execution, auto-submit, accessibility automation, iOS behavior, secrets, or local environment changes.
- Dependency changes.

## Allowed Files

- `docs/MANUAL_TEST_RESULTS.md`.
- This task file, only for checklist corrections.

## Forbidden Files

- `android/`.
- `plugins/`.
- `ios/`.
- `src/`, `App.tsx`, and other product implementation files.
- `e2e/maestro/` unless a documented run command is stale and must be corrected before validation can be recorded.
- `package.json`, lockfiles, Gradle files, Expo config files, dependency files.
- `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/adr/`, README/release/demo docs.
- Backend, telemetry, analytics, OpenAI/model API, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/MANUAL_TEST_RESULTS.md`, and `e2e/maestro/README.md` before editing.
- Prefer E2E-backed validation where possible: direct native popup smoke can be launched with `adb shell am start` and asserted with existing Maestro flows.
- Source-app selected-text menu exposure is still manual-only because Android/source-app context menus are not reliably automated by the existing Maestro setup.
- Do not add unverified source-app claims. If Chrome/other source-app checks are not manually performed during this task, record them as not run.
- Preserve local-first privacy in notes: selected text must not leave the device except through explicit user-mediated copy/share/handoff actions.
- If no emulator/device is available, update the document with the attempted commands and the reason runtime validation could not be completed; do not mark runtime checks passed.

## Acceptance Criteria

- [ ] Existing manual results and E2E native-popup run instructions are inspected before editing.
- [ ] A new dated Milestone 18/native popup validation section is added to `docs/MANUAL_TEST_RESULTS.md`.
- [ ] The new section records device/emulator model, Android version/API level, build/runtime type, and commands actually run, or explicitly says they were unavailable/not run.
- [ ] The new section records direct `ACTION_PROCESS_TEXT`/Maestro validation status using existing native popup flows when feasible.
- [ ] The new section records source-app selected-text menu status as manual-only and does not claim source-app testing unless actually performed.
- [ ] Pass/fail/known-gap notes are concrete and do not overwrite older historical results.
- [ ] No product implementation, dependency, backend, telemetry, model/API execution, auto-submit, iOS, or secret/local environment changes are made.

## Commands To Run

- `git diff --check`
- If an Android emulator/device with the development build is available, inspect device details with `adb devices`, `adb shell getprop ro.product.model`, `adb shell getprop ro.build.version.release`, and `adb shell getprop ro.build.version.sdk`.
- If an Android emulator/device with the development build is available, run the documented direct native popup smoke setup and the strongest relevant existing Maestro flow, for example `npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml` after launching `ProcessTextPopupActivity` with `adb shell am start`.
- If product code is unexpectedly changed, stop; this task should not require `npm run typecheck`, `npm run lint`, `npm run test`, or Gradle beyond any already-installed development build validation needed for runtime testing.

## Manual Test Checklist

- Confirm app icon launch opens the React Native full app, not the native popup, if manually tested.
- Confirm a supported source app such as Chrome exposes `Prompt Actions`, if manually tested.
- Confirm tapping `Prompt Actions` opens the native popup with the polished template picker, if manually tested.
- Confirm template selection reaches generated prompt/handoff state, if manually tested.
- Confirm Android Back returns from generated prompt state to template picker, then dismisses from the picker state, if manually tested.
- Confirm Copy Prompt and More apps remain user-mediated and do not auto-submit to any AI app, if manually tested.
- Record every unchecked item as not run; do not claim emulator/device/source-app manual testing unless actually performed.

## Risks

- Documentation could imply broader manual coverage than actually happened; keep pass/fail wording precise.
- Direct `ACTION_PROCESS_TEXT` Maestro smoke does not prove source-app context-menu exposure.
- Source-app exposure varies by app and Android version, so unsupported apps should be documented as source-app behavior rather than product failure when the direct intent path works.
- Privacy regression in documentation if notes imply automatic AI submission; preserve user-mediated copy/share/handoff language.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

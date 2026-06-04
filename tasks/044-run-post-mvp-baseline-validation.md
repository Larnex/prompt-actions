# Task 044: Run Post-MVP Baseline Validation

## Goal

Record the current post-MVP validation baseline before native popup refactor or UI polish work begins.

## Context

This task belongs to Milestone 11 from `docs/IMPLEMENTATION_PLAN.md`: setup, audit, and native-popup refactor safety. It follows `tasks/043-sync-post-mvp-docs-and-adr-statuses.md` and must run before Kotlin popup refactor or visual polish tasks.

The repository now has a native Android popup selected-text flow, shared SQLite storage, React Native management/history/settings surfaces, Maestro smoke flows, and a local Android config plugin for native reproducibility. This task should validate and document the current state without changing product behavior.

Preserve:

- Android-first scope.
- Native Kotlin popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- SQLite as shared local storage.
- Local-first privacy guarantees.
- Existing native reproducibility path through checked-in Android files and `plugins/` templates.

## Scope

### In Scope

- Run the baseline validation commands named in `docs/IMPLEMENTATION_PLAN.md` when available.
- Inspect package scripts before running commands.
- Validate Expo prebuild config/plugin loading with `npx expo config --type prebuild`.
- Validate TypeScript, lint, unit tests, and Android debug build.
- Inspect current native process-text manifest/activity routing enough to record baseline status.
- Add a concise baseline validation record to project docs.
- Document any command failures honestly with command output summary and likely local/environment cause.
- Document manual Android testing as not run unless actually performed.

### Out of Scope

- Product code changes.
- Native Android implementation changes.
- React Native implementation changes.
- Config plugin changes.
- Dependency changes.
- E2E flow changes unless an existing command is required and already works without product-code edits.
- New ADRs.
- Manual Android testing unless the agent actually has and uses an emulator/device.
- Backend, cloud sync, telemetry, analytics, model API execution, auto-submit behavior, iOS, secrets, or local environment changes.

## Allowed Files

- `docs/MANUAL_TEST_RESULTS.md`, for a dated baseline validation entry.
- `docs/RELEASE_READINESS.md`, only if it already tracks validation status and needs the baseline result.
- `tasks/044-run-post-mvp-baseline-validation.md`.

## Forbidden Files

- `android/`.
- `plugins/`.
- `src/`.
- `App.tsx`.
- `e2e/`.
- `package.json` and lockfiles, except inspection only.
- Secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, relevant ADRs, `docs/MANUAL_TEST_RESULTS.md`, and `docs/RELEASE_READINESS.md` before editing.
- Use the validation strategy from `docs/IMPLEMENTATION_PLAN.md`.
- Run commands from the repository root unless the command explicitly changes directory.
- Baseline commands expected for this task:
  - `npx expo config --type prebuild`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run test`
  - `cd android && ./gradlew :app:assembleDebug`
- If a command fails, do not fix product code in this task unless the failure is caused by the new documentation-only baseline entry. Record the failure and stop before staging if the failure indicates the baseline is not healthy enough for follow-up refactor.
- Keep documentation factual. Do not claim emulator/device, selected-text, or Maestro validation unless it actually ran.
- This task intentionally records a baseline; it should not improve the baseline by modifying implementation files.

## Acceptance Criteria

- [ ] `package.json` scripts are inspected before validation.
- [ ] `npx expo config --type prebuild` is run and the result is recorded.
- [ ] `npm run typecheck` is run and the result is recorded.
- [ ] `npm run lint` is run and the result is recorded.
- [ ] `npm run test` is run and the result is recorded.
- [ ] `cd android && ./gradlew :app:assembleDebug` is run and the result is recorded.
- [ ] Native manifest/activity process-text routing is inspected and summarized.
- [ ] A dated baseline validation entry is added to docs without overclaiming manual Android testing.
- [ ] No product code, native implementation, plugin, dependency, or E2E files are changed.

## Commands To Run

- `npx expo config --type prebuild`
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `cd android && ./gradlew :app:assembleDebug`
- `git diff --check`

## Manual Test Checklist

- No manual device/emulator testing is required for this baseline task.
- If manual Android testing is actually performed, record the device/emulator, Android/API version, build type, source app, selected text, expected result, actual result, pass/fail, and notes in `docs/MANUAL_TEST_RESULTS.md`.
- If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Baseline commands may expose pre-existing build/test failures; those should be recorded rather than hidden.
- Gradle build may take time or fail because of local Android environment issues.
- Expo config validation may reveal config-plugin reproducibility issues that should block later native refactor work.
- Overclaiming manual Android behavior without actual emulator/device validation would make future polish work unsafe.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

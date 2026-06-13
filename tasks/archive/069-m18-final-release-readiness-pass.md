# Task 069: Final Release Readiness Pass

## Goal

Run and document a final release-readiness pass for the Android-first portfolio/MVP state, updating the release checklist with current validation results and remaining gaps without changing product behavior.

## Context

This task belongs to Milestone 18 from `docs/IMPLEMENTATION_PLAN.md`: Native popup manual validation and demo readiness. It follows:

- Task 066, which recorded current polished native popup direct `ACTION_PROCESS_TEXT` plus Maestro validation.
- Task 067, which added polished popup demo notes and screenshots.
- Task 068, which updated the README for the post-MVP polished flow.

The project should remain an Android-first Expo development-build app with native Kotlin selected-text popup behavior, React Native management/history/settings UI, shared SQLite local storage, and user-mediated copy/share/AI handoff only.

## Scope

### In Scope

- Inspect current release/readiness docs and validation instructions.
- Run the final feasible local release-readiness checks and record exactly what passed, failed, or was not run.
- Update `docs/RELEASE_READINESS.md` with a dated final readiness section that includes:
  - commands actually run
  - automated check status
  - native build/config status when run
  - E2E/manual runtime status sourced from current records and any commands run in this task
  - explicit remaining gaps before any public/app-store release
- Keep documentation claims aligned with `README.md`, `docs/DEMO_NOTES.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/TECHNICAL_DESIGN.md`, and `e2e/maestro/README.md`.
- Preserve local-first privacy and user-mediated handoff language.

### Out of Scope

- Product implementation changes.
- Native Android/Kotlin, React Native UI, storage, settings, template CRUD, history, AI handoff, config plugin, or E2E flow changes.
- Adding screenshots or demo assets.
- Running destructive Expo prebuild/regeneration in the main working tree.
- Store publishing, signing, release automation, backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, accessibility automation, iOS behavior, secrets, or local environment changes.
- Dependency or script changes.

## Allowed Files

- `docs/RELEASE_READINESS.md`.
- This task file, only for checklist corrections if implementation discovers a stale command or acceptance detail.

## Forbidden Files

- `android/`.
- `plugins/`.
- `ios/`.
- `src/`, `App.tsx`, and other product implementation files.
- `e2e/maestro/`.
- `package.json`, lockfiles, Gradle files, Expo config files, dependency files.
- `README.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/DEMO_NOTES.md`, `docs/DEBUGGING.md`, and `docs/adr/`.
- Backend, telemetry, analytics, OpenAI/model API, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/RELEASE_READINESS.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/DEMO_NOTES.md`, `README.md`, `e2e/maestro/README.md`, and `package.json` before editing.
- Treat this as a documentation and validation pass, not a feature task.
- Use the current Milestone 18 manual results as the source of truth for runtime/manual claims unless new emulator/device commands are actually run in this task.
- If an emulator/device is available, it is acceptable to run a focused existing Maestro smoke using the documented direct `ACTION_PROCESS_TEXT` setup, but do not add or edit E2E flows.
- Do not claim source-app contextual-menu validation unless it is actually performed during this task.
- If checks fail, document the failure and fix only if the fix stays within this task's allowed files; product-code fixes require a separate task.
- Keep release posture honest: this project can be described as portfolio/MVP release-ready only if validation supports that, not app-store/public-release ready unless remaining gaps are closed.

## Acceptance Criteria

- [ ] Existing release readiness, README, demo notes, manual validation, technical design, and E2E run instructions are inspected before editing.
- [ ] `docs/RELEASE_READINESS.md` includes a new dated final readiness section.
- [ ] The new section records each command actually run and its pass/fail/not-run status.
- [ ] The new section clearly distinguishes automated checks, native Android build/config checks, E2E/runtime checks, and source-app manual checks.
- [ ] The new section does not claim manual Android/source-app validation, screenshots, clipboard/share payload checks, or AI handoff checks beyond what was actually run or already documented.
- [ ] Remaining release gaps are concrete and aligned with current docs.
- [ ] No product implementation, native Android, dependency, E2E, backend, telemetry, model/API execution, auto-submit, iOS, secret, or local environment changes are made.

## Commands To Run

- Inspect `package.json` first.
- `npx expo config --type prebuild`
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `cd android && ./gradlew :app:assembleDebug`
- `git diff --check`
- If an Android emulator/device with the development build is available, optionally run the documented direct native popup setup and `npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml`; if not run, record why/not run.

## Manual Test Checklist

- No new source-app manual testing is required for this documentation/readiness pass.
- Verify by reading that release readiness claims point to existing validation records and do not invent new manual coverage.
- If an emulator/device E2E smoke is run, record exact device/context and command output summary.
- Record source-app selected-text menu validation as not rerun unless actually performed.

## Risks

- Release documentation could overstate readiness; keep portfolio/MVP versus public/app-store release posture explicit.
- Automated checks do not prove source-app `ACTION_PROCESS_TEXT` menu exposure.
- Direct Maestro native-popup flows do not prove clipboard/share payloads or AI app handoff behavior unless those actions are actually exercised.
- Running prebuild destructively in the main working tree would risk native files; only `expo config --type prebuild` is allowed here.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

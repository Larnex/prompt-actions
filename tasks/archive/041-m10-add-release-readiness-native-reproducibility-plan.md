# Task 041: Add Release Readiness and Native Reproducibility Plan

## Goal

Add a focused release-readiness document that lists the remaining checks before portfolio/release use and defines a practical plan for making checked-in native Android changes reproducible after Expo prebuild/regeneration.

## Context

This belongs to Milestone 10: Portfolio Documentation and Release Readiness. Tasks 039 and 040 documented README architecture/setup and demo notes/known limitations. The current known gap is that native Android changes are checked in directly and are not yet represented as an Expo config plugin or other reproducibility workflow.

Preserve:

- Android-first MVP scope.
- Native Kotlin `ACTION_PROCESS_TEXT` popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- Existing manual validation records.
- Local-first privacy constraints.
- Current Expo development-build setup.

## Scope

### In Scope

- Add one focused release-readiness/native-reproducibility document under `docs/`.
- Include a release-readiness checklist for docs, automated checks, Android development build, E2E/manual validation, privacy, and known limitations.
- Identify the native Android files and behaviors that must be preserved across prebuild/regeneration.
- Define a config-plugin reproducibility plan at a planning/checklist level only.
- Include validation commands and links to existing setup, E2E, manual-test, ADR, and demo docs.
- Update `README.md` only to link to the new release-readiness document.

### Out of Scope

- Implementing an Expo config plugin.
- Running `expo prebuild` or regenerating native projects.
- Product code changes.
- Native Android implementation changes.
- React Native implementation changes.
- New tests, new E2E flows, or dependency/script changes.
- Changing recorded manual test results.
- Adding release automation, store publishing instructions, backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `docs/RELEASE_READINESS.md`.
- `README.md`, only to add a concise link to the new document.
- `tasks/041-m10-add-release-readiness-native-reproducibility-plan.md`.

## Forbidden Files

- `android/`.
- `src/`.
- `App.tsx`.
- `e2e/`.
- Existing docs other than `README.md` and `docs/RELEASE_READINESS.md`, except for inspection only.
- `package.json` and `package-lock.json`, except for inspection only.
- `ios/`.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `README.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/DEBUGGING.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/DEMO_NOTES.md`, relevant ADRs, `e2e/maestro/README.md`, and `package.json` before editing.
- Keep this docs-only. Do not implement the plugin or alter native files.
- The reproducibility plan should name concrete native files/behaviors already present, such as manifest routing, popup Activity, native storage reads, themes/styles, package visibility, and dev-build assumptions.
- The checklist should avoid overclaiming release readiness; it should separate passed/recorded status from checks still required before a public release.
- Do not claim current external Expo config-plugin API details beyond the high-level plan unless current docs were consulted.

## Acceptance Criteria

- [ ] `docs/RELEASE_READINESS.md` includes a concise release-readiness checklist.
- [ ] `docs/RELEASE_READINESS.md` identifies native Android files/behaviors that must remain reproducible.
- [ ] `docs/RELEASE_READINESS.md` defines a high-level config-plugin or reproducibility plan without implementing it.
- [ ] `docs/RELEASE_READINESS.md` includes validation commands and manual/E2E validation references.
- [ ] `docs/RELEASE_READINESS.md` includes privacy and user-control checks.
- [ ] `docs/RELEASE_READINESS.md` lists open release-readiness gaps honestly.
- [ ] `README.md` links to `docs/RELEASE_READINESS.md`.
- [ ] No product code, native Android code, package scripts, dependencies, existing manual-test records, or E2E flows are changed.

## Commands To Run

- Inspect `package.json` first.
- For this docs-only task, run `git diff --check`.
- Inspect `git diff` manually for scope, link accuracy, and overclaiming.

## Manual Test Checklist

- No device/emulator manual testing is required for this docs-only task.
- Do not claim manual Android validation unless actually performed.
- Manually review `docs/RELEASE_READINESS.md` links and command references against repository files.

## Risks

- The plan could be mistaken for an implemented config plugin; clearly mark it as a future implementation plan.
- The release checklist could overstate readiness for public app-store release.
- Missing a native Android file or behavior in the reproducibility inventory could lead to future prebuild drift.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

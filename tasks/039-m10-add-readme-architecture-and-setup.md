# Task 039: Add README Architecture and Setup

## Goal

Update the root README so a new developer or reviewer can understand the product flow, hybrid architecture, Android setup, validation commands, privacy stance, current status, and known limitations.

## Context

This belongs to Milestone 10: Portfolio Documentation and Release Readiness. It follows the completed native popup, shared SQLite template storage, template management, local history, settings, reset-defaults, and E2E validation tasks.

Preserve:

- Android-first MVP scope.
- Native Kotlin `ACTION_PROCESS_TEXT` popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- Local-first privacy constraints.
- Existing manual test documentation in `docs/MANUAL_TEST_RESULTS.md`.
- Existing debugging and validation command details in `docs/DEBUGGING.md`.

## Scope

### In Scope

- Rewrite or substantially update the root `README.md`.
- Explain the app purpose and end-to-end product flow.
- Explain the hybrid architecture: native Kotlin popup, React Native full app, shared SQLite storage.
- Explain local-first privacy and user-mediated copy/share/AI handoff.
- Document setup, development-build requirements, and validation commands.
- List current implemented features and known limitations accurately.
- Link to relevant docs, ADRs, task/e2e/manual-test documentation.

### Out of Scope

- Product code changes.
- Native Android implementation changes.
- React Native implementation changes.
- New tests, new E2E flows, or dependency/script changes.
- Changing manual test results.
- Adding release automation, store publishing instructions, backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `README.md`.
- `tasks/039-m10-add-readme-architecture-and-setup.md`.

## Forbidden Files

- `android/`.
- `src/`.
- `App.tsx`.
- `e2e/`.
- `docs/` except for inspection only.
- `package.json` and `package-lock.json`, except for inspection only.
- `ios/`.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/DEBUGGING.md`, `docs/MANUAL_TEST_RESULTS.md`, and `package.json` before editing.
- Keep README concise but complete enough for portfolio review.
- Avoid claiming validation that is not recorded in docs or actually run during this task.
- State clearly that Expo Go is not sufficient for validating native selected-text integration.
- State that selected text remains local unless the user explicitly copies, shares, or hands off the generated prompt.
- Mention source-app support for `ACTION_PROCESS_TEXT` is app-dependent.
- Prefer links to detailed docs over duplicating long manual-test matrices.

## Acceptance Criteria

- [ ] README explains the product purpose and selected-text-to-prompt flow.
- [ ] README explains the hybrid architecture and responsibilities of native Kotlin, React Native, and shared SQLite storage.
- [ ] README explains the local-first privacy stance and user-mediated handoff constraints.
- [ ] README documents setup and development commands from `package.json`.
- [ ] README explains that Android native validation requires an Expo development build, not Expo Go.
- [ ] README lists current implemented capabilities without claiming unimplemented behavior.
- [ ] README lists known limitations, including app-dependent `ACTION_PROCESS_TEXT` exposure and current AI handoff gaps.
- [ ] README links to relevant docs: PRD, technical design, implementation plan, debugging notes, manual test results, ADRs, and Maestro README.
- [ ] No product code, native Android code, package scripts, dependencies, or E2E flows are changed.

## Commands To Run

- Inspect `package.json` first.
- For this docs-only task, run `git diff --check`.
- If README edits introduce formatting uncertainty, inspect `git diff` manually.

## Manual Test Checklist

- No device/emulator manual testing is required for this docs-only task.
- Do not claim manual Android validation unless actually performed.
- Manually review README links and command names against repository files.

## Risks

- README could drift from current implementation if it describes future milestone behavior as already shipped.
- README could overclaim manual validation or source-app support.
- Privacy language must not imply selected text is sent to AI services automatically.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 040: Add Demo Notes and Known Limitations

## Goal

Add a concise demo notes document that explains how to present Prompt Actions, what to show, what to avoid overclaiming, and the current known limitations.

## Context

This belongs to Milestone 10: Portfolio Documentation and Release Readiness. Task 039 updated the root README with architecture and setup. This follow-up should make the project easier to demo without changing product behavior.

Preserve:

- Android-first MVP scope.
- Native Kotlin `ACTION_PROCESS_TEXT` popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- Local-first privacy constraints.
- Existing manual validation records in `docs/MANUAL_TEST_RESULTS.md`.
- Existing validation commands and E2E notes in `docs/DEBUGGING.md` and `e2e/maestro/README.md`.

## Scope

### In Scope

- Add one focused demo/known-limitations document under `docs/`.
- Include a short demo narrative for portfolio or interview use.
- Include a suggested demo video or live-demo sequence.
- Include setup/pre-demo checklist items that reference existing commands/docs rather than duplicating everything.
- Include honest known limitations and validation caveats.
- Include privacy and user-control talking points.
- Update `README.md` only to link to the new demo notes document.

### Out of Scope

- Product code changes.
- Native Android implementation changes.
- React Native implementation changes.
- New tests, new E2E flows, or dependency/script changes.
- Changing recorded manual test results.
- Adding screenshots, videos, binary assets, or generated media.
- Adding release automation, store publishing instructions, backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `docs/DEMO_NOTES.md`.
- `README.md`, only to add a concise link to the new document.
- `tasks/040-m10-add-demo-notes-and-known-limitations.md`.

## Forbidden Files

- `android/`.
- `src/`.
- `App.tsx`.
- `e2e/`.
- Existing docs other than `README.md` and `docs/DEMO_NOTES.md`, except for inspection only.
- `package.json` and `package-lock.json`, except for inspection only.
- `ios/`.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `README.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/DEBUGGING.md`, `docs/MANUAL_TEST_RESULTS.md`, `e2e/maestro/README.md`, and `package.json` before editing.
- Keep the demo notes concise and practical.
- Do not claim source-app support is universal; state that `ACTION_PROCESS_TEXT` exposure is source-app dependent.
- Do not claim manual device/emulator validation was run during this task unless it actually was.
- Do not imply the app sends selected text to AI services automatically.
- Prefer links to detailed validation docs over copying long matrices.

## Acceptance Criteria

- [ ] `docs/DEMO_NOTES.md` explains the demo story and target audience.
- [ ] `docs/DEMO_NOTES.md` includes a step-by-step live demo or demo video plan.
- [ ] `docs/DEMO_NOTES.md` includes a pre-demo setup checklist with links to existing setup/validation docs.
- [ ] `docs/DEMO_NOTES.md` lists known limitations and validation caveats accurately.
- [ ] `docs/DEMO_NOTES.md` includes local-first privacy and user-mediated handoff talking points.
- [ ] `README.md` links to `docs/DEMO_NOTES.md`.
- [ ] No product code, native Android code, package scripts, dependencies, existing manual-test records, or E2E flows are changed.

## Commands To Run

- Inspect `package.json` first.
- For this docs-only task, run `git diff --check`.
- Inspect `git diff` manually for scope and overclaiming.

## Manual Test Checklist

- No device/emulator manual testing is required for this docs-only task.
- Do not claim manual Android validation unless actually performed.
- Manually review `docs/DEMO_NOTES.md` links and command references against repository files.

## Risks

- Demo notes could overpromise universal Android source-app support.
- Demo notes could present future functionality as already implemented.
- Demo notes could obscure privacy constraints by implying automatic AI submission.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

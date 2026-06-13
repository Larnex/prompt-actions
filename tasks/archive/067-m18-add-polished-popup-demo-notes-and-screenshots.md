# Task 067: Add Polished Popup Demo Notes and Screenshots

## Goal

Update demo documentation with a focused polished-native-popup demo section and add current native popup screenshots that can be used for portfolio/readme review without changing product behavior.

## Context

This task belongs to Milestone 18: Native popup manual validation and demo readiness. It follows Task 066, which recorded a current direct `ACTION_PROCESS_TEXT` plus Maestro validation pass for the polished native popup.

Preserve:

- Android-first MVP scope.
- Native Kotlin `ACTION_PROCESS_TEXT` popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- Local-first privacy constraints.
- Existing manual validation records in `docs/MANUAL_TEST_RESULTS.md`.
- Existing validation commands and E2E notes in `docs/DEBUGGING.md` and `e2e/maestro/README.md`.

## Scope

### In Scope

- Update `docs/DEMO_NOTES.md` with a concise polished-popup demo section.
- Add current native popup screenshot assets under `docs/assets/` when an emulator/device is available.
- Add short captions/usage notes for the screenshots, including what each screenshot proves and what it does not prove.
- Reference the Task 066 Milestone 18 validation record for runtime status.
- Update `README.md` only if needed to point readers to the polished demo notes/screenshots.
- Keep claims limited to screenshots or validation that actually happened.

### Out of Scope

- Product code changes.
- Native Android/Kotlin, React Native UI, storage, settings, template CRUD, history, or AI handoff implementation changes.
- Adding or changing E2E flows.
- Rewriting historical manual test results.
- Release automation, store publishing instructions, backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, iOS behavior, secrets, or local environment changes.
- Dependency or script changes.

## Allowed Files

- `docs/DEMO_NOTES.md`.
- `docs/assets/`, only for polished popup screenshot assets.
- `README.md`, only for a concise link or wording update if the existing link is insufficient.
- This task file, only for checklist corrections.

## Forbidden Files

- `android/`.
- `plugins/`.
- `ios/`.
- `src/`, `App.tsx`, and other product implementation files.
- `e2e/maestro/`.
- `package.json`, lockfiles, Gradle files, Expo config files, dependency files.
- `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/adr/`, `docs/MANUAL_TEST_RESULTS.md`, and release docs.
- Backend, telemetry, analytics, OpenAI/model API, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/DEMO_NOTES.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/DEBUGGING.md`, `e2e/maestro/README.md`, and `package.json` before editing.
- Use the existing Milestone 18 validation section in `docs/MANUAL_TEST_RESULTS.md` as the source of truth for polished-popup runtime claims.
- If screenshots are captured during this task, record the exact adb launch context in `docs/DEMO_NOTES.md` or captions, and do not imply source-app selected-text menu validation unless it was actually performed.
- Prefer direct `ACTION_PROCESS_TEXT` emulator screenshots for reproducible popup states:
  - template-picker state with selected-text preview and template rows
  - generated-prompt/handoff state with Copy/Share actions visible
- If no emulator/device is available, do not fabricate screenshots. Instead add a concise screenshot plan/checklist and state that assets are still needed.
- Preserve privacy messaging: selected text must not leave the device except through explicit copy/share/handoff actions.
- Do not claim AI-app prefill or source-app support beyond the documented manual results.

## Acceptance Criteria

- [ ] `docs/DEMO_NOTES.md` includes a polished-popup screenshot/demo section.
- [ ] The demo notes include captions or descriptions for the screenshot states and what they validate.
- [ ] Screenshot assets are added under `docs/assets/` if an emulator/device is available, or the notes explicitly state screenshots could not be captured in this task.
- [ ] The notes reference the Task 066/Milestone 18 validation record without rewriting historical results.
- [ ] Privacy and user-mediated handoff language remains accurate.
- [ ] README continues to link readers to the demo notes.
- [ ] No product implementation, native Android code, dependencies, E2E flows, backend, telemetry, model/API execution, auto-submit, iOS, or secret/local environment changes are made.

## Commands To Run

- Inspect `package.json` first.
- `git diff --check`
- If an Android emulator/device with the development build is available and screenshots are captured, use `adb` to launch the native popup and capture screenshots with `adb exec-out screencap -p`.
- If product code is unexpectedly changed, stop; this task should not require `npm run typecheck`, `npm run lint`, `npm run test`, or Gradle.

## Manual Test Checklist

- If screenshots are captured, record whether they came from direct adb `ACTION_PROCESS_TEXT` launch or a real source-app selected-text flow.
- Confirm the captured template-picker screenshot shows the polished native popup and selected-text/template-picker state.
- Confirm the captured generated-prompt screenshot shows generated prompt/handoff state with user-mediated actions visible.
- Do not claim source-app context-menu validation, copy/share payload validation, or AI handoff validation unless those checks are actually performed.

## Risks

- Screenshots could imply broader source-app support than was validated; captions must say when direct adb launch was used.
- Demo notes could overpromise AI handoff prefill or auto-submit behavior; keep user-control language explicit.
- Screenshot assets can become stale after UI changes; describe them as current polished-popup examples rather than permanent spec images.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 021: Document Native Popup Manual Test Results

## Goal

Create a concise, reproducible manual validation record for the native Android process-text popup and AI handoff flow after Tasks 010–020.

## Context

Tasks 010–020 moved the selected-text flow from the React Native shell into `ProcessTextPopupActivity`, added dialog-style popup behavior, native hardcoded templates, Kotlin `{{selection}}` rendering, Copy prompt, More apps/share, ChatGPT copy-open fallback, and installed AI target detection.

The implementation plan originally lists this follow-up as `tasks/020-document-native-popup-manual-test-results.md`, but `tasks/020-detect-installed-ai-targets-in-native-popup.md` already exists. This task uses the next available number to avoid duplicate task numbering.

This task exists because native popup behavior varies by Android version, source app, installed AI apps, and emulator/device state. Recent manual validation notes exist in `docs/DEBUGGING.md`, but several details are still missing or scattered.

## Scope

### In Scope

- Inspect current native popup validation notes and task cards.
- Run or request manual Android validation for the current native popup flow if an emulator/device is available.
- Document manual test results in a durable project document.
- Record device/emulator model, Android/API version, build type, source apps tested, AI apps installed/uninstalled, templates used, and pass/fail results.
- Cover selected-text entry, normal launcher behavior, popup rendering, template generation, copy, More apps/share, ChatGPT handoff, installed-target visibility, empty text, long text, Back dismiss, and outside-tap dismiss where feasible.
- Clearly mark any checks that were not run.
- Preserve privacy expectations: no selected text should leave the device except by explicit Copy prompt, More apps/share, or AI handoff action.

### Out of Scope

- Product code changes.
- Native Android implementation changes.
- React Native UI changes.
- Fixing bugs found during manual testing.
- Adding new handoff targets.
- Implementing Claude or Gemini handoff.
- Shared storage, template CRUD, history, settings, onboarding, or release docs.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, auto-submit, accessibility automation, iOS behavior, new dependencies, broad Android permissions, or secret/local environment changes.

## Allowed Files

- `docs/DEBUGGING.md`, inspect first; update with current manual test results if this remains the manual validation log.
- `docs/TECHNICAL_DESIGN.md`, inspect first; update only with a concise factual validation-status note if needed.
- `docs/MANUAL_TEST_RESULTS.md`, create only if a separate manual test results document is clearer than continuing `docs/DEBUGGING.md`.
- `tasks/021-document-native-popup-manual-test-results.md`, inspect first if updating task status notes is necessary.

## Forbidden Files

- `android/`
- `src/`
- `App.tsx`
- `ios/`
- `package.json`
- Package-manager lockfiles
- `app.json` or `app.config.ts`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Storage, history, backend, telemetry, analytics, OpenAI API, secret, token, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: read this task first, inspect existing files before editing, keep changes small, and do not broaden scope.
- Do not edit product code. This is a documentation-only task.
- Follow `docs/PRD.md`: Android selected text must remain local unless the user explicitly copies, shares, or hands it off into another app. The documented test results should explicitly mention this.
- Follow `docs/TECHNICAL_DESIGN.md`: Expo Go is not a valid validation target for the native popup. Use an Android emulator or physical device with the native development build.
- Start from existing manual validation notes in `docs/DEBUGGING.md`; consolidate rather than duplicating contradictory records.
- If manual validation cannot be performed, document that clearly and record only the existing known validation status and gaps.
- Prefer a dated section with structured bullets or a table.
- Do not include sensitive selected text. Use generic sample text descriptions or short non-sensitive excerpts.
- If failures are found, document them as failures/gaps only. Do not fix them in this task.
- If a new `docs/MANUAL_TEST_RESULTS.md` is created, link to it from `docs/DEBUGGING.md` with a short note.
- Keep the result useful for the next task, likely `tasks/021-decide-shared-local-storage.md` from the source plan, renumbered because this task occupies `021`.

## Acceptance Criteria

- [ ] A durable manual validation record exists in `docs/DEBUGGING.md` or `docs/MANUAL_TEST_RESULTS.md`.
- [ ] The record identifies the tested emulator/device model and Android/API version, or explicitly says they were not available.
- [ ] The record identifies the build/install method used, or explicitly says no fresh install was run.
- [ ] The record identifies selected-text source apps tested, or explicitly says source-app testing was not run.
- [ ] The record covers whether `Prompt Actions` appears in supported selected-text menus.
- [ ] The record covers whether tapping `Prompt Actions` opens the native dialog-style popup.
- [ ] The record covers whether normal app-icon launch still opens the React Native app.
- [ ] The record covers cold-start behavior and already-running behavior where feasible.
- [ ] The record covers normal selected text, empty/missing text, whitespace-only text if feasible, and long selected text.
- [ ] The record covers at least the current hardcoded templates and confirms generated prompt correctness for tested templates.
- [ ] The record covers Copy prompt behavior and whether pasted content appears complete.
- [ ] The record covers More apps/share behavior and whether the full prompt is sent to the chooser/target.
- [ ] The record covers ChatGPT installed behavior if ChatGPT is available on the test device.
- [ ] The record covers ChatGPT unavailable behavior if it can be tested.
- [ ] The record covers Claude/Gemini installed-target visibility or explicitly marks those checks not run.
- [ ] The record confirms no auto-submit, accessibility automation, backend/API call, telemetry, or automatic network submission was observed.
- [ ] The record covers Back dismissal and outside-tap dismissal where feasible.
- [ ] The record clearly distinguishes passed, failed, and not-run checks.
- [ ] Any discovered bugs or untested gaps are listed without implementing fixes.
- [ ] No product code or forbidden files are modified.

## Commands To Run

Inspect `package.json` first if command context is unclear. Expected validation commands:

- `cd android && ./gradlew :app:assembleDebug`
- `npm run android`

Use `npm run android` only when installing/running on an emulator or device for manual validation. Do not claim manual Android validation unless it actually happened.

## Manual Test Checklist

On an Android emulator or physical device:

- [ ] Record emulator/device model.
- [ ] Record Android version/API level.
- [ ] Build/install the development build.
- [ ] Launch from the app icon and confirm React Native `MainActivity` opens.
- [ ] Select text in Chrome and confirm `Prompt Actions` appears.
- [ ] Tap `Prompt Actions` and confirm the native popup opens.
- [ ] Repeat selected-text entry in any available additional source apps, such as Gmail, Telegram, Google Keep, Google Docs, PDF reader, or Reddit/browser.
- [ ] Test cold start from selected text.
- [ ] Test already-running behavior from selected text.
- [ ] Test normal selected text and confirm the popup shows a bounded preview.
- [ ] Test missing/empty selected text if feasible.
- [ ] Test whitespace-only selected text if feasible.
- [ ] Test very long selected text and confirm the popup remains bounded and dismissible.
- [ ] Generate a prompt with `Summarize` and verify `{{selection}}` is replaced correctly.
- [ ] Generate a prompt with `Explain in simple terms` and verify `{{selection}}` is replaced correctly.
- [ ] Generate a prompt with `Translate` and verify `{{selection}}` is replaced correctly.
- [ ] Test multiline selected text and confirm generated/copy/share content preserves line breaks.
- [ ] Tap `Copy prompt`, paste into a local text field/app, and confirm the full generated prompt is copied.
- [ ] Tap `More apps` and confirm Android opens a user-mediated share chooser with the full generated prompt.
- [ ] With ChatGPT installed, confirm `Send to ChatGPT` appears and uses user-mediated handoff without auto-submit.
- [ ] With ChatGPT unavailable, confirm `Send to ChatGPT` is hidden/unavailable or safely guarded, and Copy prompt / More apps remain available.
- [ ] If Claude is installed, record whether the target appears and whether it remains guarded as currently designed.
- [ ] If Gemini is installed, record whether the target appears and whether it remains guarded as currently designed.
- [ ] Confirm no installed target-specific AI apps state still leaves Copy prompt and More apps available, if feasible.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] Tap outside the popup and confirm it dismisses safely, if supported on the test device.
- [ ] Confirm no prompt is auto-submitted into any AI app.
- [ ] Confirm no selected text is sent to a backend, telemetry, OpenAI API, or model service by the app before explicit user action.

## Risks

- Manual results may be incomplete if no emulator/device or target AI apps are available.
- Android selected-text support varies by source app, Android version, OEM, and work profile.
- ChatGPT, Claude, and Gemini package behavior may differ by region, install channel, or app version.
- Documentation can become stale if implementation changes are made afterward without updating the validation record.
- Recording real selected text could expose private content; use non-sensitive sample text only.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

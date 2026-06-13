# Task 022: Make Native Popup Selected-Text Preview Scrollable

## Goal

Make long selected text readable inside the native popup by turning the selected-text preview area into a bounded scrollable view, while preserving full prompt generation and handoff content.

## Context

Task 021 documented manual native popup test results. Physical Pixel 10 testing found that very long selected text is currently truncated in the popup preview, but the full selected text is still used when handing off to ChatGPT. The full handoff behavior is correct; the popup preview should be improved so the user can inspect more of the selected text without breaking the dialog layout.

This task depends on the current native popup implementation in `ProcessTextPopupActivity` from Tasks 010–020. It is a small UI follow-up and should not change template rendering, copy/share behavior, or AI handoff behavior.

## Scope

### In Scope

- Update the selected-text preview UI in `ProcessTextPopupActivity` so long selected text can be scrolled inside a bounded preview box.
- Preserve the current dialog-style popup layout and dismiss behavior.
- Keep the selected-text preview visually bounded so long text does not expand the popup beyond usable screen height.
- Preserve existing empty/whitespace-only selected-text behavior.
- Preserve the current generated-prompt preview behavior unless a tiny local adjustment is required to maintain layout.
- Preserve full selected text for `{{selection}}` rendering.
- Preserve full generated prompt for Copy prompt, More apps/share, and ChatGPT handoff.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate with normal, multiline, and very long selected text.
- Update manual/debug docs only if validation results or known gaps change.

### Out of Scope

- Replacing the full popup layout with Jetpack Compose or XML layouts.
- Redesigning the whole popup.
- Adding prompt editing.
- Changing template contents or adding templates.
- Changing Kotlin `{{selection}}` rendering behavior.
- Changing copy/share/ChatGPT handoff logic.
- Implementing Claude or Gemini handoff.
- Adding E2E tests.
- Shared storage, template CRUD, history, settings, onboarding, or release docs.
- React Native UI changes.
- Moving or changing `ACTION_PROCESS_TEXT` manifest routing.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, auto-submit, accessibility automation, iOS behavior, new dependencies, broad Android permissions, or secret/local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first.
- `android/app/src/main/res/values/strings.xml`, inspect first only if a small user-visible string is needed.
- `docs/DEBUGGING.md`, only for concise validation notes if manual validation is performed.
- `docs/MANUAL_TEST_RESULTS.md`, only for concise validation notes if manual validation is performed.
- `docs/TECHNICAL_DESIGN.md`, only if a factual native popup behavior note changes.

Use inspect first if a small native resource file must be touched.

## Forbidden Files

- `App.tsx`
- `src/`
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
- Follow `docs/TECHNICAL_DESIGN.md`: selected text must remain local unless the user explicitly copies, shares, or hands it off into another app.
- This is a native Android UI change in the Kotlin popup only.
- The current selected-text preview is a `TextView` with `maxLines = 6`, `ellipsize = TextUtils.TruncateAt.END`, and a bounded preview string. Replace or wrap this preview so the user can scroll long selected text inside a bounded area.
- Use standard Android SDK views already used by the Activity. A simple `ScrollView` containing the preview `TextView` is preferred.
- Keep the selected-text preview container bounded with an explicit max height or layout params derived from display density/screen size. Do not let the popup grow unbounded.
- The scrollable preview should show the full selected text, not only `toBoundedPreview()`, unless a separate very high safety cap is necessary for UI performance. If a safety cap is used, it must not affect generated prompt/copy/share/handoff content.
- Do not change `currentGeneratedPrompt` generation. `renderTemplate(template.body, selectedText)` must still use the full original selected text.
- Do not use the visible preview text as the source for generation, copy, share, or ChatGPT handoff.
- Keep missing/blank/whitespace-only selection behavior as the no-selected-text state.
- Keep Back and outside-tap dismissal behavior.
- Avoid new dependencies and avoid broad architecture changes.
- Do not log selected text or generated prompt content.

## Acceptance Criteria

- [ ] Long selected text is displayed in a bounded scrollable selected-text preview area in the native popup.
- [ ] Normal selected text remains readable and does not require unnecessary scrolling.
- [ ] Multiline selected text remains readable and preserves line breaks in the preview.
- [ ] Very long selected text does not expand the popup beyond usable screen height.
- [ ] The popup remains dismissible with Back.
- [ ] The popup remains dismissible by outside tap where supported.
- [ ] Empty, missing, or whitespace-only selected text still shows the no-selected-text state without template/copy/share/handoff actions.
- [ ] Template selection still works for `Summarize`, `Explain in simple terms`, and `Translate`.
- [ ] Generated prompts still use the full original selected text, not a truncated preview string.
- [ ] Copy prompt still copies the full generated prompt.
- [ ] More apps/share still sends the full generated prompt.
- [ ] ChatGPT handoff still uses the full generated prompt and remains user-mediated.
- [ ] `ACTION_PROCESS_TEXT` remains registered only on `ProcessTextPopupActivity`.
- [ ] `MainActivity` remains the normal launcher.
- [ ] No new dependencies, storage, backend, telemetry, OpenAI API calls, model execution, auto-submit, accessibility automation, iOS behavior, or broad Android permissions are added.
- [ ] Android debug build succeeds.
- [ ] Manual Android validation is either completed and described, or explicitly reported as not run.

## Commands To Run

Inspect `package.json` first if command context is unclear. Expected command:

- `cd android && ./gradlew :app:assembleDebug`

Optional if the broader project may have been affected unexpectedly:

- `npm run typecheck`
- `npm run lint`
- `npm run test`

Use `npm run android` only when installing/running on an emulator or physical device for manual validation. Do not claim manual Android validation unless it actually happened.

## Manual Test Checklist

On an Android emulator or physical device, if available:

- [ ] Build/install the development build.
- [ ] Launch from app icon and confirm React Native `MainActivity` still opens.
- [ ] Select normal text in a supported app such as Chrome or Firefox.
- [ ] Tap `Prompt Actions` and confirm the native popup opens.
- [ ] Confirm normal selected text preview is readable and visually bounded.
- [ ] Select multiline text and confirm line breaks are visible in the scrollable preview.
- [ ] Select very long text and confirm the selected-text preview scrolls within a bounded area.
- [ ] Confirm very long text does not make the popup unusable or push actions off-screen permanently.
- [ ] Select each template: `Summarize`, `Explain in simple terms`, and `Translate`.
- [ ] Confirm generated prompt preview appears after each template.
- [ ] Confirm long selected text handoff uses the full generated prompt, not only visible preview text.
- [ ] Tap `Copy prompt`, paste into a local text field/app, and confirm the full generated prompt is copied.
- [ ] Tap `More apps` and confirm Android opens a user-mediated share chooser with the full generated prompt.
- [ ] If ChatGPT is installed, tap `Send to ChatGPT` and confirm the full prompt is available or copied for manual sending; confirm no auto-submit.
- [ ] If possible, launch with whitespace-only selected text and confirm the no-selected-text state still appears.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] Tap outside the popup and confirm it dismisses safely, if supported on the test device.
- [ ] Confirm no selected text is logged, persisted, sent to a backend, telemetry service, OpenAI API, or model service before explicit user action.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Nested `ScrollView` behavior can make the popup awkward if both the whole dialog and preview area scroll.
- A selected-text preview height that is too large can crowd templates and handoff actions on small screens.
- A selected-text preview height that is too small can make normal reading worse.
- Accidentally using preview text instead of original selected text would truncate generated prompts or handoff content.
- Android layout behavior may differ across screen sizes, font scaling, and API versions.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

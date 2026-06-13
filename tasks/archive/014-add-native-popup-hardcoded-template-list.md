# Task 014: Add Native Popup Hardcoded Template List

## Goal

Add a small hardcoded native Kotlin template-choice list to `ProcessTextPopupActivity` so users can see and tap template options in the popup without generating prompts yet.

## Context

Tasks 010–013 created the native process-text popup, routed Android selected-text intents to it, added dialog-style dismiss behavior, and made selected-text receipt safe for empty and long input.

The PRD and implementation plan require the native popup to show enabled prompt templates before adding Kotlin `{{selection}}` rendering. This task is the UI-only bridge between selected-text receipt and prompt generation. It depends on Task 013 because the template list should appear only after the popup can safely handle missing, normal, and long selected text.

## Scope

### In Scope

- Add a small hardcoded Kotlin template model/list for popup UI only.
- Show at least three template choices in `ProcessTextPopupActivity` when non-empty selected text is received.
- Use PRD-aligned template titles such as `Summarize`, `Explain in simple terms`, and `Translate`.
- Display template choices as simple native Android SDK views, buttons, or rows.
- Keep the existing empty-selection state concise and safe.
- Keep the existing bounded selected-text preview behavior.
- Add minimal tap feedback for a selected template, such as showing the selected template title or marking the row selected.
- Keep `ProcessTextPopupActivity` dialog-style and dismissible.
- Keep `MainActivity` as the launcher and React Native full-app entry.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate the list in the process-text popup.

### Out of Scope

- Kotlin `{{selection}}` interpolation or generated prompt rendering.
- Prompt preview UI.
- Copy/share actions.
- AI target picker or ChatGPT/Claude/Gemini handoff.
- Persisting templates or selected text.
- Shared storage, template management, history, settings, or template CRUD.
- Dynamic template loading from React Native or TypeScript template data.
- Template search, grouping, favorites, enable/disable, or reordering.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text contents.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, auto-submit behavior, iOS behavior, or new dependencies.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/res/values/strings.xml`, inspect first if adding small user-visible strings
- `android/app/src/main/res/values/styles.xml`, inspect first; edit only if required to preserve bounded dialog layout
- `android/app/src/main/AndroidManifest.xml`, inspect only; edit only if required to preserve current routing or launch behavior
- `docs/TECHNICAL_DESIGN.md`, only for a concise factual status update after implementation
- `docs/DEBUGGING.md`, only for concise validation notes after implementation

Use inspect first if adding any small native resource file not listed above.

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

- Follow `AGENTS.md`: inspect files before editing, keep changes small, use TypeScript only for TypeScript changes, and do not broaden scope.
- Follow `docs/PRD.md`: Android MVP selected-text flow uses one `Prompt Actions` menu item and a native Kotlin contextual popup.
- Follow `docs/TECHNICAL_DESIGN.md`: hardcoded Kotlin templates are acceptable during the native popup spike; shared storage must wait for a later ADR/task.
- Keep selected text local. Do not persist, log, upload, send to React Native, or pass selected text to any third party.
- Keep template data temporary and small. A local Kotlin `data class` inside or near `ProcessTextPopupActivity` is acceptable for this spike.
- Include enough template body data for future rendering only if it keeps this task simpler, but do not render or interpolate bodies in this task.
- Prefer simple Android SDK views already used in `ProcessTextPopupActivity`; do not add Jetpack Compose, XML layout complexity, or new dependencies.
- The list should not appear in the empty-selection state if tapping a template would imply prompt generation without text.
- Tapping a template may update local UI text such as `Selected: Summarize`, but must not generate a prompt, copy text, open share sheets, or launch AI apps.
- Maintain long-text safeguards: selected-text preview must remain bounded and the dialog must remain dismissible.
- Do not change `ACTION_PROCESS_TEXT` routing. It should remain registered only on `ProcessTextPopupActivity`.
- Do not change normal app launcher behavior. `MainActivity` remains the React Native full app entry.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity` defines or uses a small hardcoded native template list.
- [ ] At least three template choices are visible when non-empty selected text is received.
- [ ] Template titles are PRD-aligned and understandable to users.
- [ ] Empty or whitespace-only selected text still shows the empty-selection state and does not show unusable template actions.
- [ ] Long selected text remains bounded and the popup remains usable and dismissible.
- [ ] Tapping a template provides minimal local UI feedback without generating a prompt.
- [ ] No Kotlin `{{selection}}` interpolation, generated prompt preview, copy/share action, AI handoff, storage, backend, telemetry, OpenAI API, direct ChatGPT automation, auto-submit, or iOS behavior is added.
- [ ] Selected text is not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service.
- [ ] `ACTION_PROCESS_TEXT` remains registered only on `ProcessTextPopupActivity`.
- [ ] `MainActivity` remains the launcher and keeps its Expo dev-client/deep-link intent filters.
- [ ] Android debug build succeeds.
- [ ] Manual Android validation is either completed and described, or explicitly reported as not run.

## Commands To Run

Inspect `package.json` first if command context is unclear. Expected command:

- `cd android && ./gradlew :app:assembleDebug`

Optional, if native changes may have affected the broader project unexpectedly:

- `npm run typecheck`
- `npm run lint`
- `npm run test`

Use `npm run android` only when installing/running on an emulator or device for manual validation. Do not claim manual Android validation unless it actually happened.

## Manual Test Checklist

On an Android emulator or physical device, if available:

- [ ] Build/install the development build.
- [ ] Launch the app from the app icon and confirm React Native `MainActivity` still opens.
- [ ] Select normal text in a supported app, such as Chrome or another text app.
- [ ] Tap `Prompt Actions` and confirm the native dialog-style popup opens.
- [ ] Confirm at least three template choices are visible.
- [ ] Tap each visible template and confirm local selection feedback appears.
- [ ] Confirm tapping a template does not generate a prompt, copy text, open a share sheet, or launch an AI app.
- [ ] Select a very long text passage and confirm the popup remains bounded and dismissible with the template list visible.
- [ ] If possible, launch with missing, empty, or whitespace-only process text and confirm the empty state appears without unusable template actions.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm no selected text is logged, persisted, sent to React Native, sent to a backend, telemetry service, OpenAI API, or other third party.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Adding too much interaction could accidentally overlap with Task 015 prompt rendering or later handoff tasks.
- Hardcoded Kotlin templates may drift from TypeScript defaults; this is acceptable for the spike but must stay clearly temporary.
- More rows can make a dialog feel full-screen if spacing is too large or long-text bounds regress.
- Showing template actions during empty-selection states could imply an unusable flow.
- Manual selected-text behavior can vary by Android API level, OEM, and source app.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 016: Add Native Popup Copy Action

## Goal

Add a guarded native copy action to the process-text popup so the user can copy the currently generated prompt from Kotlin without opening the React Native app.

## Context

Tasks 010–015 created the native Kotlin `ProcessTextPopupActivity`, routed Android `ACTION_PROCESS_TEXT` to it, added dialog-style dismiss behavior, handled empty/long selected text, showed hardcoded templates, and rendered a generated prompt with Kotlin `{{selection}}` replacement.

This task starts Milestone 5 from `docs/IMPLEMENTATION_PLAN.md`. It depends on Task 015 because copying must use the generated prompt produced after a template is selected. The old React Native copy/share task (`tasks/009-add-copy-and-share-prompt-handoff-actions.md`) remains app-shell work and must not be modified for this native selected-text flow.

## Scope

### In Scope

- Add a native Copy prompt action to `ProcessTextPopupActivity`.
- Copy the currently generated prompt after the user taps a template.
- Keep the copy action hidden, disabled, or safely guarded before a valid generated prompt exists.
- Guard against empty or whitespace-only generated prompt content.
- Show simple local feedback when copying succeeds.
- Show simple local feedback if copying is unavailable or guarded.
- Preserve selected-text empty-state behavior.
- Preserve selected-text and generated-prompt bounded preview behavior.
- Keep `ACTION_PROCESS_TEXT` routed to `ProcessTextPopupActivity` only.
- Keep `MainActivity` as the normal React Native launcher.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate copy behavior from the selected-text popup.

### Out of Scope

- Share / More apps action.
- AI target picker or ChatGPT/Claude/Gemini handoff.
- Opening another app after copy.
- Prompt editing.
- Persisting templates, selected text, generated prompts, history, or settings.
- Shared storage or template loading from React Native/TypeScript.
- Template CRUD, favorites, search, grouping, enable/disable, or reordering.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text or generated prompt contents.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, direct ChatGPT automation, auto-submit behavior, iOS behavior, new dependencies, or broad Android permissions.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/res/values/strings.xml`, inspect first if adding or changing small user-visible strings
- `android/app/src/main/res/values/styles.xml`, inspect first; edit only if required to preserve bounded dialog layout
- `android/app/src/main/AndroidManifest.xml`, inspect only; edit only if required to confirm or preserve current routing behavior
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

- Follow `AGENTS.md`: read this task first, inspect existing files before editing, keep changes small, and do not broaden scope.
- Follow `docs/PRD.md`: selected text must stay local unless the user explicitly copies, shares, or hands it off to another app. This task only adds explicit user-initiated clipboard copy.
- Follow `docs/TECHNICAL_DESIGN.md`: the native popup should not depend on the React Native bridge for the selected-text workflow.
- Use documented Android clipboard APIs such as `android.content.ClipboardManager` and `android.content.ClipData`.
- Do not add permissions for clipboard copy.
- Do not use the existing React Native `expo-clipboard` dependency for this native popup task.
- Store the full generated prompt in local Activity state when a template is tapped. The copy action must use the full generated prompt, not the bounded/truncated preview text.
- A simple native `Button` labeled `Copy prompt` below the generated prompt preview is sufficient.
- The copy button may be hidden until a template is selected, or visible but disabled/guarded until `currentGeneratedPrompt` is non-blank.
- Show local feedback with a simple `Toast` or existing popup status `TextView`. Do not log prompt contents.
- If using a `Toast`, keep the message generic, for example `Prompt copied` or `Generate a prompt first`.
- If a generated prompt is unexpectedly blank, do not copy an empty clipboard item; show guarded feedback instead.
- Android 13+ may show a system clipboard preview automatically. Do not add extra sensitive-content handling unless necessary and supported by the project SDK; keep this task minimal.
- Do not copy selected text by itself. Only copy the generated prompt after explicit user action.
- Do not open share sheets, target AI apps, or other external apps in this task.
- Do not persist selected text or generated prompts.
- Do not change `ACTION_PROCESS_TEXT` routing. It should remain registered only on `ProcessTextPopupActivity`.
- Do not change normal app launcher behavior. `MainActivity` remains the React Native full app entry.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity` includes a native Copy prompt action.
- [ ] The copy action is unavailable or safely guarded before a template has generated a prompt.
- [ ] Tapping a template stores the full generated prompt for copying.
- [ ] Copy uses the full generated prompt, not the bounded/truncated preview text.
- [ ] Empty or whitespace-only generated prompt content is not copied and shows simple guarded feedback.
- [ ] Successful copy places the generated prompt on the Android clipboard.
- [ ] Successful copy shows simple local feedback.
- [ ] Empty, missing, or whitespace-only selected text still shows the empty-selection state without usable template/copy actions.
- [ ] Long selected text and long generated prompts remain bounded in the popup UI while copied content remains complete.
- [ ] Existing template selection and Kotlin `{{selection}}` rendering behavior still works.
- [ ] Existing Back and outside-tap dismiss behavior still works.
- [ ] No share action, AI handoff, prompt editing, storage, backend, telemetry, OpenAI API, model execution, direct ChatGPT automation, auto-submit, or iOS behavior is added.
- [ ] Selected text and generated prompts are not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service.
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
- [ ] Confirm no usable copy action exists before selecting a template, or tapping it is safely guarded.
- [ ] Tap `Summarize` and confirm a generated prompt preview appears.
- [ ] Tap `Copy prompt` and confirm success feedback appears.
- [ ] Paste into a local text field/app and confirm the pasted text is the full generated prompt.
- [ ] Repeat with `Explain in simple terms` and confirm copied content changes to the newly generated prompt.
- [ ] Repeat with `Translate` and confirm copied content changes to the newly generated prompt.
- [ ] Select text with multiple lines and confirm copied prompt preserves visible line breaks from the selected text.
- [ ] Select a very long text passage and confirm the popup remains bounded, then paste elsewhere and confirm copied content is complete rather than truncated to the preview.
- [ ] If possible, launch with missing, empty, or whitespace-only process text and confirm the empty state appears without usable copy actions.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm copying does not open a share sheet, launch an AI app, persist data, or send anything over the network.
- [ ] Confirm no selected text or generated prompt is logged, sent to React Native, sent to a backend, telemetry service, OpenAI API, or other third party.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Copying the bounded preview instead of the full generated prompt would silently lose user content.
- Android clipboard UI behavior varies by OS version, especially Android 13+ clipboard previews.
- Clipboard contents are available to the OS and potentially user-authorized apps; this is acceptable only after explicit user copy action.
- Adding share or AI handoff in the same task would broaden scope and overlap with later tasks.
- Long prompts can make the dialog unusable if copy controls are added without preserving preview bounds.
- Manual selected-text behavior can vary by Android API level, OEM, and source app.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

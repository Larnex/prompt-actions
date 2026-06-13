# Task 019: Add ChatGPT Copy-Open Fallback Handoff

## Goal

Implement a safe native ChatGPT handoff from the process-text popup that copies the generated prompt and opens ChatGPT when installed, with More apps/share and copy-only fallbacks when unavailable.

## Context

Tasks 010–018 created the native Kotlin `ProcessTextPopupActivity`, routed Android `ACTION_PROCESS_TEXT` to it, added dialog-style popup behavior, handled empty/long selected text, showed hardcoded templates, rendered prompts with Kotlin `{{selection}}`, added native Copy and More apps/share actions, and added an AI-focused picker with UI-only ChatGPT/Claude/Gemini options.

This task implements the first target-specific AI handoff from Milestone 6 in `docs/IMPLEMENTATION_PLAN.md`. It depends on Task 018 because the ChatGPT row/button already exists as UI-only and must now become a guarded handoff action while preserving existing copy/share fallbacks.

## Scope

### In Scope

- Implement only the native `Send to ChatGPT` action in `ProcessTextPopupActivity`.
- Use the currently generated full prompt as the handoff content.
- Guard ChatGPT handoff before a valid generated prompt exists.
- Copy the generated prompt to the clipboard before opening ChatGPT when prefill is not guaranteed.
- Attempt a documented Android plain-text handoff where safe, such as `ACTION_SEND` constrained to the ChatGPT package if available.
- If direct share-style handoff to ChatGPT is unavailable or fails, copy the prompt and open the ChatGPT app launch intent when installed.
- If ChatGPT is not installed or cannot be opened, keep the prompt available through existing `More apps` share and `Copy prompt` fallback actions.
- Add narrowly scoped Android package visibility for ChatGPT if required on Android 11+.
- Handle missing packages, missing activities, and `ActivityNotFoundException` safely.
- Show simple local feedback for copied/opened/fallback states.
- Preserve existing `Copy prompt` behavior.
- Preserve existing `More apps` behavior.
- Preserve Claude and Gemini as UI-only guarded options.
- Preserve selected-text empty-state behavior.
- Preserve long selected-text and generated-prompt bounded preview behavior.
- Keep `ACTION_PROCESS_TEXT` routed to `ProcessTextPopupActivity` only.
- Keep `MainActivity` as the normal React Native launcher.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate installed and missing ChatGPT paths.

### Out of Scope

- Claude, Gemini, Perplexity, or any non-ChatGPT target-specific handoff.
- Configurable AI targets or settings.
- Persistent default handoff behavior.
- Prompt editing.
- Direct prompt injection into ChatGPT if it requires undocumented deep links.
- Undocumented ChatGPT deep links as a core requirement.
- Auto-submit or accessibility automation.
- Background network calls or API execution.
- Persisting templates, selected text, generated prompts, history, AI targets, or settings.
- Shared storage or template loading from React Native/TypeScript.
- Template CRUD, favorites, search, grouping, enable/disable, or reordering.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text or generated prompt contents.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, iOS behavior, new dependencies, broad Android permissions, or secret/local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/AndroidManifest.xml`, inspect first; edit only for narrowly scoped ChatGPT package visibility if needed
- `android/app/src/main/res/values/strings.xml`, inspect first if adding or changing small user-visible strings
- `docs/TECHNICAL_DESIGN.md`, only for a concise factual status update after implementation
- `docs/DEBUGGING.md`, only for concise validation notes after implementation

Use inspect first if adding any small native helper file not listed above.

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
- Follow `docs/PRD.md`: selected text must stay local unless the user explicitly copies, shares, or hands it off to another app. This handoff happens only after the user taps `Send to ChatGPT`.
- Follow `docs/TECHNICAL_DESIGN.md`: AI handoff must be layered, safe, and fallback-driven. The app must never auto-submit the prompt.
- Do not rely on undocumented ChatGPT deep links. Use documented Android intent behavior only.
- Treat ChatGPT prefill as best-effort. If prefill cannot be guaranteed, copy the prompt first and open ChatGPT so the user can paste manually.
- Use the known Android package name `com.openai.chatgpt` only for package visibility and launch/direct-share targeting.
- If Android package visibility blocks package checks on Android 11+, add a narrow `<queries>` entry for `com.openai.chatgpt` in `AndroidManifest.xml`; do not add broad package queries.
- Prefer small Kotlin helper functions in `ProcessTextPopupActivity`, for example:
  - `hasGeneratedPrompt()` or equivalent blank guard
  - `copyGeneratedPromptForHandoff()`
  - `openChatGpt()`
  - `shareToChatGptIfAvailable()` if using target-constrained `ACTION_SEND`
- Direct share-style handoff, if attempted, should use plain text with `Intent.ACTION_SEND`, `type = "text/plain"`, and `Intent.EXTRA_TEXT`, constrained to `com.openai.chatgpt` only after confirming an activity can handle it.
- Launch fallback should use `packageManager.getLaunchIntentForPackage("com.openai.chatgpt")` and handle a null launch intent safely.
- Catch `ActivityNotFoundException` and other expected package-resolution failures without crashing.
- Do not hide or remove `Copy prompt` and `More apps`; they are required fallbacks.
- If ChatGPT is unavailable, show local feedback such as `Prompt copied. ChatGPT is not installed. Use More apps to share.`
- If ChatGPT opens after copying, show local feedback before launch when useful, such as `Prompt copied. Paste it in ChatGPT.`
- If direct `ACTION_SEND` to ChatGPT succeeds, it still must not auto-submit; the user remains responsible for sending in ChatGPT.
- Do not automatically open the Android share chooser unless the user taps `More apps`; for ChatGPT failure, surface feedback and leave the existing fallback buttons available.
- Do not persist selected text, generated prompts, or handoff target selections.
- Do not log selected text or generated prompt content.
- Do not change `ACTION_PROCESS_TEXT` routing. It should remain registered only on `ProcessTextPopupActivity`.
- Do not change normal app launcher behavior. `MainActivity` remains the React Native full app entry.

## Acceptance Criteria

- [ ] `Send to ChatGPT` is implemented as a native guarded action in `ProcessTextPopupActivity`.
- [ ] The ChatGPT action is unavailable or safely guarded before a template has generated a non-blank prompt.
- [ ] ChatGPT handoff uses the full generated prompt, not the bounded/truncated preview text.
- [ ] Empty or whitespace-only generated prompt content is not handed off and shows simple guarded feedback.
- [ ] The implementation uses documented Android intents and/or package launch APIs only.
- [ ] If direct plain-text handoff to ChatGPT is attempted, it uses `ACTION_SEND`, `text/plain`, and `Intent.EXTRA_TEXT`, and does not auto-submit.
- [ ] If direct ChatGPT handoff is unavailable or fails, the prompt is copied and the app attempts to open ChatGPT when installed.
- [ ] If ChatGPT is installed and launchable, tapping `Send to ChatGPT` opens ChatGPT or an explicit ChatGPT handoff surface and leaves the user in control to paste/send manually.
- [ ] If ChatGPT is not installed or cannot be opened, the app shows local feedback and does not crash.
- [ ] Existing `Copy prompt` still copies the full generated prompt.
- [ ] Existing `More apps` still opens Android's user-mediated share chooser with the full generated prompt.
- [ ] Claude and Gemini controls remain UI-only guarded options and do not launch apps or perform target-specific handoff.
- [ ] Empty, missing, or whitespace-only selected text still shows the empty-selection state without usable template/copy/share/AI target actions.
- [ ] Long selected text and long generated prompts remain bounded in the popup UI while copied/shared/handoff content remains complete.
- [ ] Existing template selection and Kotlin `{{selection}}` rendering behavior still works.
- [ ] Existing Back and outside-tap dismiss behavior still works.
- [ ] Package visibility changes, if added, are narrowly scoped to ChatGPT and do not add broad package queries or unrelated permissions.
- [ ] No undocumented deep links, auto-submit, accessibility automation, prompt editing, storage, backend, telemetry, OpenAI API, model execution, direct ChatGPT automation, or iOS behavior is added.
- [ ] Selected text and generated prompts are not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service except through the explicit user-selected ChatGPT or More apps handoff.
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
- [ ] Confirm no usable ChatGPT handoff exists before selecting a template, or tapping it is safely guarded.
- [ ] Tap `Summarize` and confirm a generated prompt preview appears.
- [ ] Tap `Send to ChatGPT` with ChatGPT installed and confirm the prompt is available by direct handoff or copied before ChatGPT opens.
- [ ] Confirm ChatGPT does not auto-submit the prompt.
- [ ] Confirm the user can manually paste/send in ChatGPT if the prompt is copied rather than prefilled.
- [ ] Tap `Copy prompt` and confirm the full generated prompt is copied.
- [ ] Tap `More apps` and confirm Android opens a chooser or target selection flow with the full generated prompt.
- [ ] Repeat with `Explain in simple terms` and confirm ChatGPT handoff uses the newly generated prompt.
- [ ] Repeat with `Translate` and confirm ChatGPT handoff uses the newly generated prompt.
- [ ] Select text with multiple lines and confirm the handed-off or copied prompt preserves line breaks from the selected text.
- [ ] Select a very long text passage and confirm selected-text and generated-prompt previews remain bounded while handoff/copy/share content remains complete.
- [ ] Test on a device/emulator without ChatGPT installed, or temporarily uninstall/disable ChatGPT, and confirm `Send to ChatGPT` shows safe fallback feedback without crashing.
- [ ] Confirm missing ChatGPT does not automatically open More apps unless the user taps `More apps`.
- [ ] Tap `Send to Claude` and confirm it remains UI-only guarded feedback.
- [ ] Tap `Send to Gemini` and confirm it remains UI-only guarded feedback.
- [ ] If possible, launch with missing, empty, or whitespace-only process text and confirm the empty state appears without usable handoff actions.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm ChatGPT handoff does not use undocumented deep links, auto-submit, accessibility automation, backend calls, telemetry, OpenAI API calls, or model execution.
- [ ] Confirm no selected text or generated prompt is logged, sent to React Native, sent to a backend, telemetry service, OpenAI API, or other third party before the user explicitly chooses ChatGPT or More apps.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- ChatGPT may not support reliable prompt prefill through documented Android intents on all versions.
- ChatGPT package name or share behavior can change.
- Package visibility behavior differs by Android version and may make installed-app checks unreliable without a narrow manifest query.
- Copy-then-open fallback can surprise users if feedback is unclear; local messaging should explain that the user may need to paste manually.
- Android external app launch behavior varies by API level, OEM, installed app version, and work-profile settings.
- Long prompts may be truncated or transformed by the receiving app even when this app sends/copies the full text.
- Broadening this task to Claude/Gemini/settings/storage would overlap later milestones.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

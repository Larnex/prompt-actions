# Debugging

## Foundation commands

Use npm for this project. The root lockfile is `package-lock.json`.

Install dependencies:

npm install

Start Metro for an Expo development build:

npm run start

Run TypeScript validation:

npm run typecheck

Run lint validation:

npm run lint

Run unit tests:

npm run test

Check the Android development-build command without building:

npm run android -- --help

Build and run the Android development build on an emulator or device:

npm run android

## Android notes

Expo Go is not a valid validation target for the selected-text integration because `ACTION_PROCESS_TEXT` requires native Android manifest/activity behavior.

Native Android files now exist under `android/`. The original selected-text spike was implemented through `MainActivity`, but selected-text routing now points to the minimal dialog-style native `ProcessTextPopupActivity` shell. Do not claim Android manual validation unless the app was actually run on an emulator or physical device.

The React Native shell uses `expo-clipboard` for its copy actions. The native process-text popup uses Android clipboard APIs directly and does not require an additional dependency. After installing or changing native Expo modules, rebuild the Android development build with `npm run android`; an already-installed development build may not include the new native module.

Validate the current selected-text route on an Android emulator or physical device:

- Select text in a supported Android app.
- Confirm Prompt Actions appears in the selected-text menu.
- Tap Prompt Actions and confirm the native dialog-style popup opens with either a selected-text received state or an empty selected-text state.
- For non-empty selected text, confirm the popup shows the hardcoded template choices and tapping each template shows a bounded generated-prompt preview that includes the selected text.
- After generating a prompt, confirm the AI-focused handoff picker always shows Copy prompt and More apps.
- Confirm Send to ChatGPT, Send to Claude, and Send to Gemini appear only when the corresponding AI app is detected as installed/resolvable.
- If no target-specific AI apps are detected, confirm the popup says `No installed AI apps detected. Use Copy prompt or More apps.` while Copy prompt and More apps remain available.
- Tap Send to ChatGPT, when shown, and confirm ChatGPT handoff uses user-mediated Android app handoff only; the app must not auto-submit anything.
- If ChatGPT is installed, confirm the generated prompt is available in ChatGPT or copied before ChatGPT opens so the user can paste manually.
- If ChatGPT is not installed, confirm Send to ChatGPT is hidden/unavailable and Copy prompt / More apps remain available.
- If Send to Claude or Send to Gemini appears, confirm it still shows local `AI target handoff coming soon` feedback without opening another app, copying automatically, or auto-submitting anything.
- After generating a prompt, tap Copy prompt and confirm the copied text can be pasted into a local text field/app.
- After generating a prompt, tap More apps and confirm Android opens a user-mediated share chooser with the full generated prompt as plain text.
- Confirm app icon launch still opens the React Native app.
- Press Back and confirm the popup dismisses safely.
- If supported, tap outside the popup and confirm it dismisses safely.
- Repeat with the app closed for cold start.
- Repeat with the app already running if feasible.
- Confirm normal selected text shows only a concise bounded preview.
- Confirm long selected text remains bounded and the popup stays dismissible.
- Confirm no network submission, telemetry, or direct ChatGPT automation occurs.

Useful native Android build check:

cd android && ./gradlew :app:assembleDebug

Manual validation reported after Task 020:

- Result: installed AI target detection behavior was reported as manually verified.
- Automated check: `cd android && ./gradlew :app:assembleDebug` passed during implementation and validation.
- Gaps: device/emulator model, Android version, source app, exact installed/uninstalled target matrix, exact templates used, multiline preservation, app icon launch, Back dismissal, and outside-tap dismissal were not separately recorded for Task 020.

Manual validation reported after Task 019:

- Result: ChatGPT installed path was reported as verified; the generated/selected prompt content was available in ChatGPT for manual user submission.
- Result: ChatGPT uninstalled path was reported as verified; local feedback appeared saying ChatGPT is not installed.
- Privacy/user-control note: ChatGPT handoff remains user-mediated and must not auto-submit.
- Automated check: `cd android && ./gradlew :app:assembleDebug` passed during implementation and validation.
- Gaps: device/emulator model, Android version, source app, exact template used, full prompt completeness, multiline preservation, app icon launch, Back dismissal, and outside-tap dismissal were not separately re-recorded for Task 019.

Manual validation reported after Task 018:

- Emulator/device: Android emulator shown in provided screenshot.
- Result: native dialog-style popup opened with selected text received, generated prompt preview visible after selecting `Explain in simple terms`, and AI-focused handoff picker visible.
- Result: picker showed `Send to ChatGPT`, `Send to Claude`, `Send to Gemini`, `Copy prompt`, and `More apps`.
- Result: tapping an AI target showed local UI-only feedback: `AI target handoff coming soon`.
- Privacy/user-control note: screenshot shows no AI app launch, no auto-submit, and no automatic copy/share from the AI target placeholder.
- Automated check: `cd android && ./gradlew :app:assembleDebug` passed before this manual validation report.
- Gaps: Copy prompt, More apps/share, app icon launch, empty/whitespace-only behavior, Back dismissal, outside-tap dismissal, multiline preservation, and very long selected-text behavior were not separately re-recorded for Task 018.

Manual validation reported after Task 017:

- Emulator/device: Android emulator shown in provided screenshots.
- Source app shown in screenshots: Chrome on `en.wikipedia.org`.
- Result: native dialog-style popup opened from selected text, generated prompt preview was visible after selecting `Translate`, `Copy prompt` and `More apps` were visible.
- Result: tapping `More apps` opened Android's share sheet with the full generated prompt as plain text.
- Result: ChatGPT appeared as an available share target and received the generated prompt in its composer for manual user submission.
- Privacy/user-control note: screenshots show user-mediated share target selection and no auto-submit.
- Automated check: `cd android && ./gradlew :app:assembleDebug` passed before this manual validation report.
- Gaps: very long generated prompt completeness, multiline preservation, app icon launch, empty/whitespace-only behavior, Back dismissal, and outside-tap dismissal were not separately re-recorded for Task 017.

Manual validation reported after Task 016:

- Emulator/device: Android emulator shown in provided screenshot.
- Source app shown in screenshot: Chrome on `en.wikipedia.org`.
- Result: native dialog-style popup opened from selected text, generated prompt preview was visible after selecting `Translate`, `Copy prompt` was visible, and Android clipboard preview appeared after copying.
- Automated check: `cd android && ./gradlew :app:assembleDebug` passed.
- Gaps: pasted clipboard content, very long generated prompt completeness, multiline preservation, app icon launch, empty/whitespace-only behavior, Back dismissal, and outside-tap dismissal were not separately re-recorded for Task 016.

Manual validation reported after Task 015:

- Result: native Kotlin `{{selection}}` rendering in the popup was reported as verified.
- Scope: generated prompt preview only; no native copy/share or AI handoff was added.
- Gaps: emulator/device, Android version, source app, empty/whitespace-only behavior, multiline behavior, and very long selected-text behavior were not separately recorded for Task 015.

Manual validation reported after Task 014:

- Emulator/device: Android emulator shown in provided screenshot.
- Source app shown in screenshot: Chrome on `en.wikipedia.org`.
- Result: native dialog-style popup opened from selected text, showed a bounded selected-text preview, showed three hardcoded template choices, and tapping `Summarize` showed `Selected: Summarize` feedback.
- Scope: no prompt generation, copy/share, or AI handoff was shown in the popup.
- Gaps: empty/whitespace-only and very long selected-text behavior were not separately re-recorded for Task 014.

Manual validation reported after Task 013:

- Emulator/device: Pixel 8 emulator.
- Source app shown in screenshots: Chrome on `en.wikipedia.org`.
- Result: normal selected text showed `Selected text received` with a concise bounded preview.
- Result: empty/missing selected text showed `No selected text was received.` without crashing.
- Result: long selected text stayed bounded/truncated in the popup preview.
- Whitespace-only direct intent behavior was not separately recorded.

Manual validation reported after Task 012:

- Result: popup shape and dismiss behavior were reported as manually verified.
- Scope: dialog-like/bounded popup behavior, Back dismissal, and outside-tap dismissal.
- Device/emulator, Android version, and selected-text source app were not recorded.

Manual validation recorded 2026-06-03:

- Emulator/device: Android emulator `13.5_Freeform_API_33`.
- Command: `npm run android`.
- Build: debug development build installed successfully from `android/app/build/outputs/apk/debug/app-debug.apk`.
- Metro/dev client: Metro was running and the development build loaded `node_modules/expo/AppEntry.js` successfully.
- Source app: selected-text source app was not recorded.
- Result: the `Prompt Actions` selected-text context menu option appeared, opened the app, and selected text was passed into the React Native debug shell successfully.
- Cold-start behavior with Metro running: passed for the development-build spike.
- Already-running behavior: passed. With the app already open and showing previous selected text, selecting different text in another app and tapping `Prompt Actions` updated the displayed text in the React Native debug shell.

Known development-build behavior: if the app is cold-started while Metro is not running, the Expo development build menu may open and prompt to start the app with `npx expo start`. This is expected for the current development-build stage and is not proof of a native handoff failure.

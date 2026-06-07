# Debugging

## Foundation commands

Use npm for this project. The root lockfile is `package-lock.json`.

Install dependencies:

npm install

Start Metro for an Expo development build:

npm run start

Run the standard local validation suite:

npm run validate

Run all non-device checks, including Expo config and Android debug build validation:

npm run validate:all

Generate an AI-readable validation report under `.ai/reports/`:

npm run validate:report

Generate a report that also runs Expo config and Android debug build validation:

npm run validate:report -- --all

Run the automated release-readiness gate before a demo or release candidate:

npm run release:readiness

If you need to skip device/emulator Maestro smoke while still producing an honest automated report:

npm run release:readiness -- --skip-e2e

The release-readiness gate runs deterministic automated checks, writes `.ai/reports/latest-validation.md`, `.ai/reports/latest-validation.json`, and `.ai/reports/latest-release-readiness.md`, and prints the manual checks that remain required. It is not app-store readiness and does not replace real source-app selected-text manual Android testing.

Check task-lifecycle metadata before opening a PR:

scripts/check-task-reference.sh --task tasks/073-rn-redesign-templates-screen-compact-rows.md

If you have a drafted final response or PR body in a file, also verify it includes checks, manual Android status, and known gaps/follow-up wording:

scripts/check-task-reference.sh --task tasks/073-rn-redesign-templates-screen-compact-rows.md --checklist /tmp/pr-body.md

Run individual validation checks when a narrower loop is useful:

npm run typecheck

npm run lint

npm run test

npm run validate:config

npm run validate:android

Validate Android native regeneration from the local Expo config plugin in a temporary copy outside the main working tree:

npm run validate:android:regeneration

For a faster contract-only smoke that skips the regenerated Gradle build:

npm run validate:android:regeneration -- --skip-build

Capture an Android UI snapshot from a connected emulator or device:

npm run ui:snapshot

For user-visible UI tasks, capture before/after artifacts under a task-specific local directory:

npm run ui:snapshot:before -- task-073

npm run ui:snapshot:after -- task-073

npm run ui:compare -- --task task-073

Task-specific snapshots are written to `.ai/ui/<task-id>/before` and `.ai/ui/<task-id>/after`. Each snapshot captures `screen.png`, `window.xml`, `focus.txt`, `device.txt`, `logcat.txt`, `logcat-react-native.txt`, `metadata.txt`, and a local README. The compare command writes a lightweight `.ai/ui/<task-id>/compare/report.md` with screenshot checksums and artifact links; it is not a pixel-diff tool.

UI screenshots and hierarchy dumps are local visual QA artifacts only. They help agents inspect visible layout, clipping, hierarchy, focus, device state, and logs before/after a patch, but they are not a substitute for real source-app selected-text manual Android validation and do not prove copy/share/AI handoff payload correctness.

The validation report script writes `.ai/reports/latest-validation.md` and `.ai/reports/latest-validation.json`. It records git status, changed files, command pass/fail/skip status, E2E/UI artifact paths, manual Android testing status, and known gaps. The `.ai/` directory is ignored by git.

Run a React Native Maestro smoke flow after installing a development build and starting Metro:

npm run e2e:rn:smoke

Run native popup Maestro smoke scenarios after installing a development build:

npm run e2e:native:happy

npm run e2e:native:empty

npm run e2e:native:long

npm run e2e:native:polish

npm run e2e:native:extra-long

Run a Maestro flow directly after installing a development build:

npm run e2e -- e2e/maestro/template-editor-create-edit.yaml

Run a Maestro flow directly on a specific device:

npm run e2e -- --device emulator-5554 e2e/maestro/template-editor-create-edit.yaml

Check the Android development-build command without building:

npm run android -- --help

Build and run the Android development build on an emulator or device:

npm run android

## Android notes

Expo Go is not a valid validation target for the selected-text integration because `ACTION_PROCESS_TEXT` requires native Android manifest/activity behavior.

Native Android files now exist under `android/`. The original selected-text spike was implemented through `MainActivity`, but selected-text routing now points to the minimal dialog-style native `ProcessTextPopupActivity` shell. Do not claim Android manual validation unless the app was actually run on an emulator or physical device.

The React Native shell uses `expo-clipboard` for its copy actions. The React Native-side shared template storage foundation uses `expo-sqlite`; after installing or changing native Expo modules, rebuild the Android development build with `npm run android` because an already-installed development build may not include the new native module. The native process-text popup uses Android clipboard APIs directly and does not require an additional clipboard dependency.

Validate the current selected-text route on an Android emulator or physical device:

- Select text in a supported Android app.
- Confirm Prompt Actions appears in the selected-text menu.
- Tap Prompt Actions and confirm the native dialog-style popup opens with either a selected-text received state or an empty selected-text state.
- For non-empty selected text, confirm the popup shows popup-enabled templates from shared SQLite storage when storage has been initialized; if storage is unavailable, confirm the fallback hardcoded template choices appear.
- Tap a template and confirm it shows a bounded scrollable generated-prompt preview that includes the selected text.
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
- Confirm normal selected text shows a readable bounded preview.
- Confirm long selected text scrolls inside the bounded selected-text preview and the popup stays dismissible.
- After generating a prompt from long selected text, confirm the selected-text preview and generated-prompt preview remain scrollable enough that Copy prompt and More apps are reachable.
- Confirm no network submission, telemetry, or direct ChatGPT automation occurs.

Useful native Android build check:

cd android && ./gradlew :app:assembleDebug

Shared template storage notes:

- React Native opens SQLite database `prompt-actions.db` through `expo-sqlite`.
- On Android, the native popup reads the same database at `<app files dir>/SQLite/prompt-actions.db` using Android SQLite APIs.
- Template rows live in `prompt_templates`.
- Boolean template flags are stored as integer `0`/`1` values for native Android reads.
- Default templates seed only when the template table is empty.
- The React Native debug shell initializes shared template storage on launch, renders templates from SQLite, and persists favorite and popup-enabled toggles locally.
- The React Native debug shell includes a `Storage runtime smoke` card. Tap `Run storage smoke` in an Android development build to initialize storage, read all templates, read popup-enabled templates, and confirm repeated initialization does not duplicate defaults.
- The Task 025 storage runtime smoke was user-reported as passed.
- The native popup reads rows where `is_enabled_in_popup = 1`, ordered by `sort_order ASC, title COLLATE NOCASE ASC`, and falls back to hardcoded Kotlin templates when the database, table, or enabled readable rows are unavailable.
- If rapid React Native favorite/popup toggling causes `NativeDatabase.execAsync` Android null-pointer errors, check for overlapping SQLite operations. Current template storage uses a singleton database promise and serializes top-level template operations; keep future storage writes on that path.

Useful native popup Maestro smoke check:

npm run e2e:native:happy

The native popup wrapper launches `ProcessTextPopupActivity` with a local `ACTION_PROCESS_TEXT` adb intent, then runs the matching Maestro assertion flow. It detects `ANDROID_SERIAL` or requires exactly one connected Android device/emulator, and writes Maestro debug artifacts to `.ai/e2e/latest` by default. Override the artifact path with `E2E_DEBUG_OUTPUT`.

The Maestro smoke check validates popup UI behavior, not source-app text-selection menu exposure. The long selected-text smoke test validates the strongest practical layout signal: a very long process-text payload opens the popup, template selection still works, generated prompt UI appears, and Copy prompt / More apps remain reachable. It does not assert the exact inner native `ScrollView` offset. Keep the target device unlocked before running it; secure physical-device locks may prevent Maestro from seeing the popup.

Manual validation summary:

- Consolidated native popup validation status is recorded in `docs/MANUAL_TEST_RESULTS.md`.
- Keep this file for debugging commands and short task-by-task notes; update `docs/MANUAL_TEST_RESULTS.md` for complete dated manual validation passes.

Validation after Task 029:

- Result: the React Native app now has a dedicated stored-template management list that reuses the existing SQLite-backed favorite and popup-enabled toggle handlers.
- Automated checks: `npm run typecheck`, `npm run lint`, and `npm run test` passed during Task 029 validation.
- Gaps: no emulator/device runtime UI pass was performed for Task 029, and native popup sync after toggling popup visibility from the management list was not manually rechecked.

Manual validation reported after Task 028:

- Result: user reported the React Native shared-template picker reads/writes SQLite successfully after Task 028.
- Result: user reported favorite and popup-enabled toggles persisted after the concurrency fix.
- Result: user reported rapid favorite/popup toggling no longer reproduced the previous `NativeDatabase.execAsync` null-pointer error after storage operations were serialized and concurrent UI toggles were disabled while saving.
- Automated checks: `npm run typecheck`, `npm run lint`, `npm run test`, and `git diff --check` passed during Task 028 validation.
- Gaps: device/emulator, Android/API version, build/install command, and exact manual reproduction steps were not separately recorded for the Task 028 user-reported pass.

Manual validation reported after Task 027:

- Result: user reported that prompt templates from the app/shared SQLite storage render in the native popup.
- Automated checks: `npm run typecheck`, `npm run lint`, `npm run test`, and `cd android && ./gradlew :app:assembleDebug` passed during Task 027 validation.
- Maestro direct-intent smoke: `npm run e2e:maestro -- emulator-5554` passed on `Pixel_8_API_35` during Task 027 validation. A later validation attempt was aborted and should not be treated as a completed check.
- Gaps: device/source-app/build details for the user-reported shared-template render pass were not separately recorded; disabled-template hiding, controlled database-missing fallback, and copy/share payloads from a clearly distinguished shared-storage template row were not fully tested.

Manual validation reported after Task 022:

- Result: user-reported manual pass succeeded after making the native popup selected-text preview scrollable and adding nested-scroll handling.
- Result: selected-text preview scrolls initially and remains scrollable after generated prompt content appears.
- Result: generated prompt preview scrolls in a bounded box.
- Result: full selected text remains the source for generated prompts; full generated prompt remains the source for copy/share/ChatGPT handoff actions.
- Automated checks: `cd android && ./gradlew :app:assembleDebug` passed; `npm run e2e:maestro -- emulator-5554` passed on `Pixel_8_API_35` for direct `ACTION_PROCESS_TEXT` popup smoke coverage.
- Gaps: device/source app for the Task 022 user-reported manual pass were not separately recorded; Maestro does not assert exact inner `ScrollView` offset.

Manual validation reported after Task 021:

- Result: documentation-only consolidation completed in `docs/MANUAL_TEST_RESULTS.md`.
- Current connected device observed through adb: `emulator-5554`, AVD `Pixel_8_API_35`, model `sdk_gphone16k_arm64`, Android 15 / API 35.
- Installed AI packages observed through adb: ChatGPT (`com.openai.chatgpt`) installed; Claude and Gemini package checks were not listed.
- Automated check: `cd android && ./gradlew :app:assembleDebug` passed.
- Maestro smoke check: `npm run e2e:maestro -- emulator-5554` passed on `Pixel_8_API_35` for direct `ACTION_PROCESS_TEXT` popup launch and UI assertions.
- User run recorded: `npm run android -- --device Pixel_8_API_35` built successfully, installed `android/app/build/outputs/apk/debug/app-debug.apk`, started Metro, and opened the Expo development build URL on the emulator.
- Manual selected-text source-app check on a physical Pixel 10 was reported: Chrome, Firefox, Samsung Internet, Brave, Edge, and a plain text editor showed `Prompt Actions`, and the full flow worked as expected when the action appeared; whitespace-only selected text showed the no-selected-text state as expected; Wikipedia, Gmail, and Google Keep did not show `Prompt Actions`; Messages, Google Docs, PDF readers, and Reddit did not expose the desired standard selected-text context menu in the tested flow.
- Physical Pixel 10 flow checks reported as passed: app icon opens React Native full app, cold start selected-text flow, already-running selected-text flow, multiline selected text, very long selected text handoff completeness, Back dismiss, and outside-tap dismiss. Note: this Task 021 pass predated the Task 022 scrollable selected-text preview update.
- Gaps: see `docs/MANUAL_TEST_RESULTS.md` for the consolidated pass/fail/not-run matrix.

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

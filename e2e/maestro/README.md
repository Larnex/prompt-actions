# Maestro E2E Smoke Tests

These smoke tests validate the native Android popup by launching `ProcessTextPopupActivity` with a direct `ACTION_PROCESS_TEXT` intent and asserting the popup UI with Maestro. A separate template-editor smoke covers the React Native management UI and then verifies a created popup-enabled template is visible to the native popup.

## What they cover

- Non-empty process-text launch opens the native popup.
- Template buttons are visible.
- Selecting a template shows generated prompt UI.
- Copy prompt and More apps actions appear after prompt generation.
- Blank/whitespace process text shows the no-selected-text state.
- Very long process text keeps the popup usable enough to select a template and reach handoff actions after prompt generation.
- Template editor create/edit validation in the React Native full app.
- Shared SQLite sync from React Native-created templates to the native popup on the next process-text launch.

## What they do not cover

These tests do not automate selecting text inside source apps such as Chrome, Gmail, or Firefox. Android source-app text-selection menus are app- and OS-dependent, so source-app exposure of `Prompt Actions` remains a manual validation checklist item in `docs/MANUAL_TEST_RESULTS.md`.

The long selected-text smoke test does not assert the exact inner `ScrollView` offset because Maestro cannot reliably target the native preview box without test IDs. It instead validates the strongest practical layout signal: a very long `ACTION_PROCESS_TEXT` payload opens the popup, template selection still works, generated prompt UI appears, and Copy prompt / More apps remain reachable without triggering third-party handoff.

## Run

Install the Android development build on an emulator or physical device first:

npm run android

Unlock the target device and keep it awake, then run the native popup smoke tests:

npm run e2e:maestro

Run the template editor smoke test with Metro/dev-server available for the React Native full app. The runner opens the Expo development build through the dev-client deep link instead of using the development-build server picker, then verifies native-popup sync in the same run. It defaults to `http://127.0.0.1:8081` and runs `adb reverse tcp:8081 tcp:8081` for emulator/device access:

npm run e2e:maestro:template-editor

To target a specific adb device:

npm run e2e:maestro -- emulator-5554

npm run e2e:maestro:template-editor -- emulator-5554

or set `ANDROID_SERIAL`:

ANDROID_SERIAL=emulator-5554 npm run e2e:maestro

ANDROID_SERIAL=emulator-5554 npm run e2e:maestro:template-editor

If your target cannot use `adb reverse`, pass the Expo dev-server base URL shown by the development build menu:

EXPO_DEV_SERVER_URL=http://192.168.1.15:8081 npm run e2e:maestro:template-editor -- emulator-5554

If Maestro only sees System UI or lock-screen elements, unlock the device manually and run the command again. The runners attempt to wake/dismiss keyguard, but secure physical-device locks may still require manual unlock.

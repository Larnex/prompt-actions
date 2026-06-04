# Maestro E2E Smoke Tests

These smoke tests validate the native Android popup by launching `ProcessTextPopupActivity` with a direct `ACTION_PROCESS_TEXT` intent and asserting the popup UI with Maestro.

## What they cover

- Non-empty process-text launch opens the native popup.
- Template buttons are visible.
- Selecting a template shows generated prompt UI.
- Copy prompt and More apps actions appear after prompt generation.
- Blank/whitespace process text shows the no-selected-text state.
- Very long process text keeps the popup usable enough to select a template and reach handoff actions after prompt generation.

## What they do not cover

These tests do not automate selecting text inside source apps such as Chrome, Gmail, or Firefox. Android source-app text-selection menus are app- and OS-dependent, so source-app exposure of `Prompt Actions` remains a manual validation checklist item in `docs/MANUAL_TEST_RESULTS.md`.

The long selected-text smoke test does not assert the exact inner `ScrollView` offset because Maestro cannot reliably target the native preview box without test IDs. It instead validates the strongest practical layout signal: a very long `ACTION_PROCESS_TEXT` payload opens the popup, template selection still works, generated prompt UI appears, and Copy prompt / More apps remain reachable without triggering third-party handoff.

## Run

Install the Android development build on an emulator or physical device first:

npm run android

Unlock the target device and keep it awake, then run the smoke tests:

npm run e2e:maestro

To target a specific adb device:

npm run e2e:maestro -- emulator-5554

or set `ANDROID_SERIAL`:

ANDROID_SERIAL=emulator-5554 npm run e2e:maestro

If Maestro only sees System UI or lock-screen elements, unlock the device manually and run the command again. The runner attempts to wake/dismiss keyguard, but secure physical-device locks may still require manual unlock.

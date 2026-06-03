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

Check the Android development-build command without building:

npm run android -- --help

Build and run the Android development build on an emulator or device:

npm run android

## Android notes

Expo Go is not a valid validation target for the selected-text integration because `ACTION_PROCESS_TEXT` requires native Android manifest/activity behavior.

No `android/` directory or native Android selected-text implementation exists in the current foundation. Do not claim Android manual validation unless the app was actually run on an emulator or physical device.

When the selected-text spike is implemented, validate on an Android emulator or physical device:

- Select text in a supported Android app.
- Confirm Prompt Actions appears in the selected-text menu.
- Tap Prompt Actions and confirm the app opens.
- Confirm the selected text appears in the React Native UI.
- Repeat with the app closed for cold start.
- Repeat with the app already running.
- Check empty/missing selected text behavior if possible.
- Confirm no network submission, telemetry, or direct ChatGPT automation occurs.

## Known current validation gap

The minimal app passes typecheck and lint, but the Android development build still needs device/emulator validation.

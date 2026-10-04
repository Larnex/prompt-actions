# Committed `android/` is the native source of truth

The native Android popup lives in the committed `android/` directory and is maintained by hand. The local Expo config plugin (`plugins/withPromptActionsAndroid.js`) and its `plugins/android/*.kt` template copies were removed. Archived tasks 041/042 added them for "native reproducibility", but the guarantee was never real: the plugin copy had already drifted from `android/` (the checkbox hotfix landed only in `android/`), the drift script's file list was stale, and it was not part of `npm run validate`.

## Considered Options

- Keep the plugin and dual copies, and fix the drift check. Rejected: every popup change would still be written twice.
- Move to full Continuous Native Generation: gitignore `android/` and move the Kotlin into a local Expo module under `modules/`. This is Expo's recommended shape, but it is unproven for a standalone `PROCESS_TEXT` Activity and a large migration. It stays a possible later project and this decision does not block it.
- Commit `android/` and delete the plugin. Chosen. Expo supports opting out of CNG, and EAS Build skips prebuild when `android/` exists.

## Consequences

- `npx expo prebuild --clean` is destructive here: it would replace the popup with a vanilla template. Recover with `git checkout android`. Do not run it.
- Expo SDK / React Native upgrades no longer regenerate native files. Upgrade dependencies (`npm install expo@^N`, `npx expo install --fix`, `npx expo-doctor`), then apply the native diff from Expo's native project upgrade helper (https://docs.expo.dev/bare/upgrade/) to `android/` by hand, one SDK at a time.
- `versionName` and the application id are owned by `android/app/build.gradle`. `versionCode` is owned by EAS (`appVersionSource: remote` with `autoIncrement` in `eas.json`); the `versionCode` in `build.gradle` is not authoritative for EAS builds.
- Source-text tests such as `src/features/native/aiHandoffTargets.test.ts` read the committed `android/` files.

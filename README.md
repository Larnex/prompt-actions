# Prompt Actions

Android-first React Native app for turning selected text into reusable prompt actions.

## Current foundation

This repository is initialized as a minimal Expo TypeScript app for Android development builds. The Android `ACTION_PROCESS_TEXT` selected-text integration is intentionally not implemented yet.

## Local-first privacy stance

Selected text and generated prompts must stay on-device unless the user explicitly copies or shares content into another app. The MVP has no backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, or direct ChatGPT automation.

## Package manager

Use npm. Keep exactly one root lockfile: `package-lock.json`.

## Development commands

See `docs/DEBUGGING.md` for validation and Android development-build debugging notes.

Install dependencies:

npm install

Start Metro for a development build:

npm run start

Build and run the Android development build:

npm run android

Run TypeScript validation:

npm run typecheck

Run lint validation:

npm run lint

## Android development-build notes

Expo Go is not a valid validation target for the future selected-text spike because `ACTION_PROCESS_TEXT` requires native Android manifest/activity behavior. Use an Expo development build through `npm run android` when validating native Android integration.

The first native selected-text task must create `docs/TECHNICAL_DESIGN.md` before adding manifest, activity, or native-module changes.

## Known limitations

- Android selected-text contextual menu integration is not implemented yet.
- Template selection, prompt generation, copy/share, ChatGPT handoff, local storage, and history are not implemented yet.
- Manual Android validation requires an emulator or physical Android device.

# Prompt Actions

Android-first React Native app for turning selected text into reusable prompt actions.

## Current foundation

This repository is initialized as an Expo TypeScript app for Android development builds. The first Android `ACTION_PROCESS_TEXT` spike is implemented through `MainActivity`, with selected text passed into a React Native app shell that includes local default templates, grouped picker UI, search, in-memory favorites, editable inline prompt preview, and copy/share handoff actions.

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

Run unit tests:

npm run test

## Android development-build notes

Expo Go is not a valid validation target for selected-text behavior because `ACTION_PROCESS_TEXT` requires native Android manifest/activity behavior. Use an Expo development build through `npm run android` when validating native Android integration.

Native selected-text implementation details are documented in `docs/TECHNICAL_DESIGN.md`. The initial development-build spike has been manually validated on an Android emulator with Metro running; see `docs/DEBUGGING.md` for details.

## Known limitations

- Android selected-text contextual menu integration is implemented as a validated development-build spike.
- Local default template data, pure `{{selection}}` interpolation, grouped template picker, search, and in-memory favorites UI are implemented.
- Generated prompts can be previewed and edited inline in memory, then copied or shared by explicit user action; ChatGPT handoff, local storage, persistent favorites, and history are not implemented yet.
- Further Android native validation requires an emulator or physical Android device; Expo Go is not sufficient.

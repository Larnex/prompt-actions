# ADR: Use Expo development build for Android-first MVP

## Status

Accepted and implemented.

The repository is now an Expo development-build app for Android, with checked-in native Android files and npm validation scripts. Expo Go remains unsuitable for the selected-text/native-popup workflow.

## Context

The MVP must prove Android selected-text entry using `ACTION_PROCESS_TEXT`, receive the selected text in the app, and pass it into React Native UI. The repository is currently mostly empty and needs a React Native foundation.

Expo Go is not sufficient because the app needs native Android manifest/activity behavior. A full bare React Native setup would support the native work, but adds more initial project maintenance before the spike is proven.

## Options Considered

- Expo Go-only app: fastest to start, but cannot validate the required Android native selected-text integration.
- Expo development build: supports Expo tooling while allowing native Android configuration needed for `ACTION_PROCESS_TEXT`.
- Bare React Native app: supports native Android directly, but increases setup and maintenance for an MVP spike.

## Decision

Use an Expo development build for the Android-first MVP.

The project should initialize as a TypeScript Expo app prepared for Android development builds, with native Android changes isolated and documented when selected-text/native-popup behavior is implemented.

## Consequences

Positive:

- Keeps Expo developer ergonomics while allowing required native Android integration.
- Supports the PRD requirement for React Native, TypeScript, Android-first development, and local-first behavior.
- Avoids prematurely taking on full bare React Native maintenance.
- Makes it clear that Expo Go is not the validation target for the selected-text spike.

Negative:

- Requires development-build setup before native integration can be tested.
- Native Android changes may require prebuild/regeneration discipline.
- Adds some complexity compared with a pure Expo Go prototype.

## Validation

This decision works if:

- The app can be built and run as an Android development build.
- The Android process-text spike can add the required manifest/activity behavior.
- Selecting text in supported Android apps shows Prompt Actions in the contextual menu.
- Tapping the action opens the app and displays the selected text.
- No backend, cloud sync, OpenAI API execution, or iOS implementation is required for the MVP spike.

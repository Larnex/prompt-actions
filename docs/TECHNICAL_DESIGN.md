# Technical Design

## Current foundation

Prompt Actions is currently a minimal Android-only Expo TypeScript app configured for Expo development builds.

Current tooling:

- Package manager: npm.
- Root lockfile: `package-lock.json`.
- App framework: Expo SDK 56 with React Native and TypeScript.
- Development-build dependency: `expo-dev-client`.
- Validation scripts: `npm run typecheck` and `npm run lint`.
- Android run script: `npm run android`, mapped to `expo run:android`.

## Platform scope

The MVP is Android-first. `app.json` limits Expo platforms to Android for the current foundation.

## Native Android status

Native Android selected-text behavior is not implemented yet.

There is currently no `android/` directory, no Android manifest change, no custom Activity, and no `ACTION_PROCESS_TEXT` intent filter.

Before native selected-text implementation, define the handoff design for:

- Android `ACTION_PROCESS_TEXT` intent handling.
- Passing selected text into React Native state.
- Cold-start and already-running app behavior.
- Empty or missing selected text handling.

## Privacy constraints

Selected text must remain local unless the user explicitly copies or shares content into another app. The current foundation adds no backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, or direct ChatGPT automation.

## Storage status

No local storage layer is implemented yet. Storage decisions for templates and history remain future work and should be documented before persistence is added.

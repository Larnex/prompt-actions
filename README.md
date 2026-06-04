# Prompt Actions

Android-first React Native app for turning selected text into reusable prompt actions.

## Current foundation

This repository is initialized as an Expo TypeScript app for Android development builds. Android `ACTION_PROCESS_TEXT` now routes to a native dialog-style `ProcessTextPopupActivity` that handles empty selected text, shows a bounded scrollable selected-text preview, reads popup-enabled templates from shared SQLite storage with hardcoded Kotlin fallback templates, renders a bounded scrollable generated-prompt preview with Kotlin `{{selection}}` replacement, and shows an AI-focused handoff picker with installed-target detection, ChatGPT copy/open handoff, UI-only Claude/Gemini placeholders when detected, Copy prompt, and More apps/share fallback actions after explicit user action. `MainActivity` remains the React Native full-app launcher and contains the transitional management/debug shell: templates are loaded from shared SQLite, a dedicated management list shows stored templates and local favorite/popup visibility controls, search/grouping still work in the prompt picker, and generated prompts can be edited, copied, or shared by explicit user action.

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

Run a Maestro flow after installing a development build:

npm run e2e -- e2e/maestro/template-editor-create-edit.yaml

## Android development-build notes

Expo Go is not a valid validation target for selected-text behavior because `ACTION_PROCESS_TEXT` requires native Android manifest/activity behavior. Use an Expo development build through `npm run android` when validating native Android integration.

Native selected-text implementation details are documented in `docs/TECHNICAL_DESIGN.md`. The initial development-build spike and the later dialog-style popup behavior have been manually validated; see `docs/DEBUGGING.md` and `docs/MANUAL_TEST_RESULTS.md` for recorded details and gaps. Maestro smoke tests can directly launch the native process-text popup with test intent data; source-app context-menu exposure remains manual because it varies by Android app.

## Known limitations

- Android selected-text contextual menu integration currently routes to a validated native dialog-style popup with empty-state handling, bounded scrollable selected-text preview, shared SQLite popup-enabled template reads with hardcoded fallback choices, bounded scrollable native generated-prompt preview, native copy action, and native More apps/share action.
- Local default template seed data, pure `{{selection}}` interpolation, grouped template picker, search, a dedicated stored-template management list, and SQLite-backed favorite/popup-enabled toggles are implemented in the React Native shell.
- Generated prompts can be previewed and edited inline in the React Native shell, then copied or shared by explicit user action. The native popup can copy generated prompts, open Android's share chooser, detect installed AI targets, hand off to ChatGPT with safe copy/open fallback, and read popup-enabled templates from shared SQLite storage. Full React Native template create/edit/duplicate/delete/reorder flows, Claude/Gemini handoff, settings, and history are not implemented yet.
- Android source-app support for `ACTION_PROCESS_TEXT` is app-dependent. Manual testing found Chrome, Firefox, Samsung Internet, Brave, Edge, and a plain text editor expose `Prompt Actions`, while some apps such as Wikipedia, Gmail, Google Keep, Messages, Google Docs, PDF readers, and Reddit did not expose the desired standard selected-text flow.
- Further Android native validation requires an emulator or physical Android device; Expo Go is not sufficient.

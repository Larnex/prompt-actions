# Prompt Actions

Prompt Actions is an Android-first React Native app that turns selected text into reusable AI-ready prompts.

Core polished flow:

Selected text in another Android app → `Prompt Actions` context-menu item → native Kotlin popup → choose a prompt template → review generated prompt → copy, share, or user-mediated AI handoff.

The project is local-first and built as an Expo development-build app with checked-in native Android code. Expo Go is not sufficient for validating the selected-text integration.

## Product shape

Prompt Actions has two surfaces:

- Native contextual popup: the fast Android selected-text workflow. It receives `ACTION_PROCESS_TEXT`, reads `Intent.EXTRA_PROCESS_TEXT`, shows popup-enabled templates, renders prompts with `{{selection}}`, displays a generated-prompt/handoff state, and exposes user-mediated Copy prompt, Share, and AI-focused handoff actions.
- React Native full app: the management surface. It is launched from the app icon and manages templates, local prompt history, settings, reset-defaults behavior, and React Native prompt preview workflows.

## Hybrid architecture

### Native Android / Kotlin

`android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt` is registered for Android `ACTION_PROCESS_TEXT` with `text/plain`. It is the selected-text entry point and is intentionally separate from the React Native launcher.

Current native popup behavior includes:

- safe handling for missing, blank, normal, multiline, and long selected text
- polished dialog-style template picker with header, selected-text preview, compact template rows, local icons, and a `Manage templates` action
- generated-prompt state with bounded preview, visible back affordance, AI handoff row, and stable Copy/Share actions
- popup-enabled template reads from shared SQLite, with hardcoded Kotlin fallback templates when storage is missing or empty
- persisted AI target enabled-setting reads from shared SQLite, with safe fallback to local installed-target detection
- local Kotlin `{{selection}}` rendering
- explicit Copy prompt and Share actions
- local installed-target detection for ChatGPT, Claude, and Gemini
- ChatGPT copy/open fallback handoff when available
- Claude/Gemini guarded placeholder behavior when detected
- no auto-submit and no automatic backend/model submission

`MainActivity` remains the normal app launcher and React Native host.

### React Native / TypeScript

The React Native app contains the full-app management surface:

- shared-template loading from SQLite
- template picker with grouping/search
- template management list
- create/edit/duplicate/delete template flows
- favorite and popup-enabled toggles
- prompt preview/editing from local source text
- explicit copy/share actions
- local history save/copy/delete/clear flows
- local settings for history and AI target enablement
- reset bundled default templates action

### Shared SQLite storage

Shared local storage uses `expo-sqlite` from React Native and native Android SQLite reads from Kotlin.

Current contract:

- database: `prompt-actions.db`
- Android path: app files directory under `SQLite/prompt-actions.db`
- template table: `prompt_templates`
- history table: `prompt_history`
- settings tables: `app_settings` and `ai_handoff_targets`
- integer `0`/`1` flags for native-readable booleans
- native popup reads enabled templates ordered by sort order/title and falls back safely when unavailable

See `docs/TECHNICAL_DESIGN.md` and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` for details.

## Local-first privacy

Selected text and generated prompts stay on-device unless the user explicitly copies, shares, or hands off the prompt into another app.

The MVP does not include:

- backend services
- user accounts
- cloud sync
- telemetry or analytics
- OpenAI/model API execution
- direct ChatGPT automation
- accessibility-based auto-submit behavior
- iOS support

AI app handoff is user-mediated. The app may copy a prompt and open or share to another app after an explicit user action, but it must never auto-submit the prompt.

## Setup

Use npm. Keep the root `package-lock.json` as the single lockfile.

Install dependencies:

npm install

Start Metro for the Expo development build:

npm run start

Build and run the Android development build:

npm run android

Run the standard local validation suite:

npm run validate

Run all non-device checks, including Expo config and Android debug build validation:

npm run validate:all

Run individual validation checks when a narrower loop is useful:

npm run typecheck

npm run lint

npm run test

npm run validate:config

npm run validate:android

Capture an Android UI snapshot from a connected emulator or device:

npm run ui:snapshot

Run a Maestro flow after installing a development build:

npm run e2e -- e2e/maestro/template-editor-create-edit.yaml

Run a Maestro flow on a specific device:

npm run e2e -- --device emulator-5554 e2e/maestro/template-editor-create-edit.yaml

## Android validation notes

Expo Go cannot validate this app's selected-text behavior because the core workflow depends on Android manifest/activity integration. Use an installed Expo development build on an emulator or physical Android device.

Android source-app support for `ACTION_PROCESS_TEXT` is app-dependent. Recorded manual testing found `Prompt Actions` appears in some browsers and plain text editors, while apps such as Gmail, Google Keep, Google Docs, PDF readers, Messages, and Reddit may not expose the standard selected-text process-text menu in the tested flows.

Current Milestone 18 validation includes a direct `ACTION_PROCESS_TEXT` launch plus Maestro smoke pass for the polished native popup on an Android emulator. That pass validated the native popup states and reachability of user-mediated actions, but it did not rerun third-party source-app context-menu checks, clipboard/share payload checks, or AI handoff payload checks. See `docs/MANUAL_TEST_RESULTS.md` for the authoritative validation record.

Maestro flows cover direct native popup launches through local adb `ACTION_PROCESS_TEXT` intents and React Native product flows, but they do not automate selecting text inside third-party source apps. See `e2e/maestro/README.md` for exact commands and limitations.

## Demo notes and screenshots

Polished native popup demo notes and screenshot references live in `docs/DEMO_NOTES.md`.

Those screenshots were captured from a direct emulator `ACTION_PROCESS_TEXT` launch. They are useful for README/portfolio review, but they do not prove third-party source-app context-menu exposure. Use `docs/MANUAL_TEST_RESULTS.md` for what has actually been manually or automatically validated.

## Current status

Implemented:

- Android development-build foundation with native Android files checked in
- native `ACTION_PROCESS_TEXT` popup route
- polished native template picker and generated-prompt/handoff states
- native template rendering, back navigation, copy, share, and ChatGPT copy/open fallback
- native AI target settings reads from shared SQLite, with installed-target fallback
- shared SQLite template/settings/history storage between React Native and Kotlin
- React Native template management list and create/edit/duplicate/delete actions
- React Native favorite and popup-enabled toggles
- React Native local source-text prompt preview path
- local prompt history storage and UI
- history-enabled setting and AI target setting storage
- reset bundled default templates action
- local Expo config plugin for native Android reproducibility support
- Vitest coverage for pure TypeScript logic
- Maestro smoke coverage for native popup and React Native template/history flows
- polished-popup demo notes and current Milestone 18 validation record

Known limitations:

- Source apps decide whether to show `ACTION_PROCESS_TEXT`; the app cannot force every Android app to expose `Prompt Actions`.
- Current Milestone 18 validation used direct adb `ACTION_PROCESS_TEXT` plus Maestro, not a fresh real source-app manual pass.
- Clipboard payload, Android share payload, and AI target handoff payloads were not revalidated in the latest Milestone 18 pass.
- Claude and Gemini native handoff remain guarded placeholder behavior when detected; ChatGPT has the implemented copy/open fallback path.
- Native popup does not write local prompt history.
- Direct AI-app prefill behavior can vary by target app and Android version; copy/share fallbacks remain the reliable path.
- Native Android reproducibility is supported by a local config plugin, but full regenerated-output build/install/E2E validation remains a release-readiness gap.
- iOS is out of scope for the MVP.

## Documentation map

- Product requirements: `docs/PRD.md`
- Implementation plan and milestones: `docs/IMPLEMENTATION_PLAN.md`
- Technical design and current architecture: `docs/TECHNICAL_DESIGN.md`
- Development/debugging commands: `docs/DEBUGGING.md`
- Manual Android validation record: `docs/MANUAL_TEST_RESULTS.md`
- Demo notes and polished popup screenshots: `docs/DEMO_NOTES.md`
- Release readiness and native reproducibility: `docs/RELEASE_READINESS.md`
- Maestro E2E flows: `e2e/maestro/README.md`
- Expo Android development-build ADR: `docs/adr/2026-06-03-use-expo-development-build-android-mvp.md`
- Native contextual popup ADR: `docs/adr/2026-06-04-use-native-kotlin-contextual-popup.md`
- Shared SQLite storage ADR: `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`

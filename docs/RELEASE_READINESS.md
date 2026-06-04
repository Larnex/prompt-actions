# Release Readiness and Native Reproducibility

This document is a checklist and plan. It does not mean the app is ready for public app-store release, and it does not implement an Expo config plugin yet.

## Current release posture

Prompt Actions is currently best described as an Android-first portfolio/MVP development build:

- Expo development build is required for native selected-text validation.
- Native Android code is checked in under `android/`.
- The selected-text workflow routes to a native Kotlin popup Activity.
- React Native provides the full-app management/history/settings surface.
- Shared local data uses SQLite through `expo-sqlite` and native Android SQLite reads.
- Manual source-app validation is recorded, but not every Android app exposes `ACTION_PROCESS_TEXT`.

## Release-readiness checklist

### Documentation

- [x] README explains the product flow, hybrid architecture, local-first privacy stance, setup commands, and known limitations.
- [x] Demo notes exist in `docs/DEMO_NOTES.md`.
- [x] Manual Android validation status is consolidated in `docs/MANUAL_TEST_RESULTS.md`.
- [x] Technical design documents native popup, React Native, shared SQLite, handoff, and privacy constraints.
- [ ] Add dated release-candidate notes before any public demo or published build.
- [ ] Update known limitations after each manual validation pass.

### Automated checks

Run before a release candidate or portfolio recording:

npm run typecheck

npm run lint

npm run test

For native Android build health:

cd android && ./gradlew :app:assembleDebug

For Maestro coverage, install an Android development build first and follow `e2e/maestro/README.md`. The current useful smoke set includes:

- `e2e/maestro/process-text-happy.yaml`
- `e2e/maestro/process-text-empty.yaml`
- `e2e/maestro/process-text-long.yaml`
- `e2e/maestro/template-editor-create-edit.yaml`
- `e2e/maestro/template-editor-duplicate-delete.yaml`
- `e2e/maestro/template-reset-defaults.yaml`
- `e2e/maestro/history-save-copy-delete-clear.yaml`
- `e2e/maestro/template-editor-popup-sync.yaml`

### Manual Android checks

Manual validation is still required for source-app contextual-menu exposure because Maestro direct-intent flows do not prove that third-party apps expose `Prompt Actions`.

Use `docs/MANUAL_TEST_RESULTS.md` as the source of recorded results. Before a public demo or release candidate, rerun and record:

- app icon opens React Native full app
- Chrome or another reliable source app shows `Prompt Actions`
- selected-text cold start opens the native popup
- already-running selected-text flow opens the native popup with the latest text
- blank/whitespace and long selected-text states are safe
- template selection generates expected prompt text
- Copy prompt copies the full generated prompt
- More apps/share receives the full generated prompt
- ChatGPT path remains user-mediated when installed
- Claude/Gemini placeholders do not auto-submit or unexpectedly hand off
- no automatic backend/API/model submission is observed

### Privacy and user-control checks

Before any release candidate, confirm by code review and runtime smoke where feasible:

- selected text is not sent to a backend, telemetry service, analytics service, or model API
- generated prompts leave the app only after explicit Copy, More apps/share, or AI handoff action
- native popup does not auto-submit into AI apps
- React Native history saves remain explicit user actions
- native popup does not silently write prompt history until a scoped task implements it
- no new broad Android permissions were added without review

### Product limitations to keep visible

- `ACTION_PROCESS_TEXT` source-app exposure is app-dependent.
- Expo Go is not a valid native selected-text validation target.
- Direct AI app handoff behavior varies by target app and Android version.
- ChatGPT has copy/open fallback behavior; Claude and Gemini are guarded placeholders when detected.
- Native popup does not consume persisted AI target settings yet.
- Native popup does not write history yet.
- Native Android changes are checked in directly and mirrored by a local Android config plugin for future guarded prebuild/regeneration validation.
- iOS, backend, cloud sync, user accounts, model execution, direct automation, and auto-submit are out of MVP scope.

## Native Android reproducibility inventory

These checked-in native files and behaviors must be preserved if Expo prebuild/regeneration is introduced.

### Manifest and package visibility

File: `android/app/src/main/AndroidManifest.xml`

Preserve:

- `.ProcessTextPopupActivity` registered as the `ACTION_PROCESS_TEXT` / `text/plain` target.
- Intent filter label points to `@string/process_text_action_name` so the Android menu shows `Prompt Actions`.
- `.ProcessTextPopupActivity` remains exported for process-text launch and uses popup theme, portrait orientation, no-history, and excluded-from-recents behavior.
- `.MainActivity` remains the launcher and React Native host.
- Process-text routing does not move back to `.MainActivity` unless a future ADR changes the architecture.
- Narrow package visibility queries remain available for current AI target checks: ChatGPT, Claude, and Gemini.
- Development-build manifest entries from Expo are not interpreted as permission to send selected text over the network.

### Kotlin popup and native helpers

Files:

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`
- `android/app/src/main/java/com/promptactions/app/ProcessTextState.kt`
- `android/app/src/main/java/com/promptactions/app/PromptTemplateRenderer.kt`
- `android/app/src/main/java/com/promptactions/app/DefaultPopupTemplates.kt`
- `android/app/src/main/java/com/promptactions/app/AiTargetDetector.kt`
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`
- `android/app/src/main/java/com/promptactions/app/MainActivity.kt`
- `android/app/src/main/java/com/promptactions/app/MainApplication.kt`

Preserve:

- popup reads `Intent.EXTRA_PROCESS_TEXT` locally and treats blank/whitespace text as empty
- bounded scrollable selected-text and generated-prompt previews remain usable for long text
- native template rendering replaces `{{selection}}` without calling React Native or a backend
- hardcoded fallback templates remain available when SQLite is missing/unreadable/empty
- native popup reads popup-enabled templates from `<app files dir>/SQLite/prompt-actions.db`
- SQLite table/column assumptions stay aligned with React Native storage contracts
- Copy prompt, More apps/share, and ChatGPT fallback remain explicit user actions
- Claude/Gemini placeholder behavior remains guarded until implemented in a scoped task
- `MainActivity` continues to launch the React Native full app normally and does not handle process-text intents
- the removed React Native process-text handoff module/package stays removed unless a future ADR/task intentionally adds a new full-app fallback

### Android resources

Files:

- `android/app/src/main/res/values/strings.xml`
- `android/app/src/main/res/values/styles.xml`
- app icon and splash resources under `android/app/src/main/res/`

Preserve:

- app name and process-text action label stay `Prompt Actions`
- popup strings remain local and user-mediated
- `Theme.App.ProcessTextPopup` remains dialog-style, floating, no-title, outside-tap dismissible, and transparent-background as currently designed
- normal app splash/theme behavior for `MainActivity` remains intact

### Expo and app identity

Files:

- `app.json`
- `package.json`
- `package-lock.json`

Preserve:

- Android package name: `com.promptactions.app`
- Android-only MVP platform scope
- Expo development-build dependencies and scripts
- npm as the package manager with `package-lock.json` as the root lockfile

## Config-plugin reproducibility workflow

A local Android-only config plugin now exists at `plugins/withPromptActionsAndroid.js` and is registered in `app.json`.

The plugin is intended to reproduce the native popup integration during future Expo prebuild/CNG work. It currently handles:

- process-text Activity manifest entry for `.ProcessTextPopupActivity`
- narrow package visibility queries for ChatGPT, Claude, and Gemini
- process-text string resources
- `Theme.App.ProcessTextPopup` style resources
- copying Kotlin source templates for `ProcessTextPopupActivity.kt` and `SharedTemplateStorage.kt`

Current plugin source templates live under `plugins/android/`. Until a stronger generation workflow exists, future native popup code changes must update both:

- checked-in native source under `android/app/src/main/java/com/promptactions/app/`
- matching plugin templates under `plugins/android/`

Safe validation commands for the plugin:

npx expo config --type prebuild

npm run typecheck

npm run lint

npm run test

git diff --check

Guarded regeneration workflow for a future task:

1. Create a temporary copy or worktree outside the main working tree.
2. Run `npx expo prebuild --clean --no-install --platform android` only in that temporary location.
3. Inspect generated `AndroidManifest.xml`, strings, styles, and copied Kotlin files.
4. Compare generated native behavior against this document and `docs/TECHNICAL_DESIGN.md`.
5. Run Android build validation in the temporary location.
6. Install the regenerated development build if needed.
7. Run direct native popup Maestro smoke flows.
8. Record any drift before changing the main working tree.

Guardrails:

- Do not run destructive `expo prebuild --clean` in the main working tree.
- Do not remove checked-in native files until the plugin workflow is proven by a temporary regeneration pass.
- Do not broaden into iOS support.
- Do not add telemetry, backend, cloud sync, model APIs, or auto-submit behavior.
- Keep the native popup path local-first and user-mediated.

## Open release-readiness gaps

- A local config plugin now exists and has been smoke-validated with a temporary Android prebuild, but full generated-file comparison, Android build, install, and E2E validation have not been run from regenerated output.
- Current runtime builds still depend on checked-in `android/` files until the plugin workflow is proven end-to-end.
- A public release candidate should rerun a complete manual Android source-app matrix and record current device/build details.
- Native popup does not yet read persisted AI target settings.
- Native popup does not write history.
- Some recorded manual validation passes lack exact device/source-app/build details.
- Store publishing, signing, app icon polish, screenshots, and release automation are not covered by this MVP checklist.

## References

- README and setup summary: `../README.md`
- Product requirements: `PRD.md`
- Technical design: `TECHNICAL_DESIGN.md`
- Debugging and validation commands: `DEBUGGING.md`
- Manual validation record: `MANUAL_TEST_RESULTS.md`
- Demo notes: `DEMO_NOTES.md`
- Maestro E2E notes: `../e2e/maestro/README.md`
- Expo development-build ADR: `adr/2026-06-03-use-expo-development-build-android-mvp.md`
- Native popup ADR: `adr/2026-06-04-use-native-kotlin-contextual-popup.md`
- Shared SQLite ADR: `adr/2026-06-04-use-sqlite-for-shared-local-storage.md`

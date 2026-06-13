# Release Readiness and Native Reproducibility

This document is a checklist and plan. It does not mean the app is ready for public app-store release. A local Expo config plugin exists for Android native reproducibility support, but full regenerated-output validation remains a release-readiness gap.

## Current release posture

Prompt Actions is currently best described as an Android-first portfolio/MVP development build:

- Expo development build is required for native selected-text validation.
- Native Android code is checked in under `android/`.
- The selected-text workflow routes to a native Kotlin popup Activity.
- React Native provides the full-app management/history/settings surface.
- Shared local data uses SQLite through `expo-sqlite` and native Android SQLite reads.
- Manual source-app validation is recorded, but not every Android app exposes `ACTION_PROCESS_TEXT`.

## EAS readiness

EAS configuration now exists for Android-only builds, but this does not mean the app is store-ready or publicly releasable.

Build profiles in `eas.json`:

- `development`: internal Android development-client APK for native selected-text validation. This uses `expo-dev-client` and is not for store submission.
- `preview`: internal Android APK for stakeholder/manual testing without implying public release readiness.
- `production`: Android app bundle candidate for future release work. This profile is not submitted automatically and must not be treated as app-store readiness by itself.

Manual EAS workflows under `.eas/workflows/`:

- `preview.yml`: manually triggered Android preview build using the `preview` profile.
- `release-candidate.yml`: manually triggered validation-report step followed by an Android production-candidate build. It prints the manual Android/source-app checklist reminder and does not submit to Google Play.

Before first EAS use, an Expo account/project still needs to be connected with `npx eas-cli@latest init` or equivalent project setup so `app.json` receives the real `extra.eas.projectId`. Do not invent or commit a fake project ID.

Useful EAS commands after project setup and login:

npx eas-cli@latest build --platform android --profile development

npx eas-cli@latest build --platform android --profile preview

npx eas-cli@latest build --platform android --profile production

npx eas-cli@latest workflow:run .eas/workflows/preview.yml

npx eas-cli@latest workflow:run .eas/workflows/release-candidate.yml

## Final readiness pass — 2026-06-05

Purpose: record the final Milestone 18 portfolio/MVP readiness pass after polished native popup validation, demo notes/screenshots, and README updates.

Release posture after this pass: Prompt Actions is in a commit-ready Android portfolio/MVP state, not an app-store/public-production release. Public release would still require the gaps listed below, especially a fresh source-app manual matrix and full regenerated-output validation.

### Commands run in this pass

| Command | Result | Notes |
| --- | --- | --- |
| `npx expo config --type prebuild` | Passed | Config loaded the Android-only Expo app and the local `./plugins/withPromptActionsAndroid` config plugin. |
| `npm run typecheck` | Passed | TypeScript completed with no reported errors. |
| `npm run lint` | Passed | ESLint completed with no reported errors. |
| `npm run test` | Passed | Vitest reported 12 test files passed and 43 tests passed. |
| `cd android && ./gradlew :app:assembleDebug` | Passed | Debug build completed successfully. Gradle reported existing deprecation notices and the Expo constants `NODE_ENV` fallback notice, but `BUILD SUCCESSFUL`. |
| `adb devices` and device `getprop`/`pm path` checks | Passed | Observed `emulator-5554`, model `sdk_gphone16k_arm64`, Android `15` / API `35`, with `com.promptactions.app` installed. |
| Direct `ACTION_PROCESS_TEXT` launch plus `npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml` using an extra-long final-readiness payload | Failed | The popup launched, but Maestro failed asserting `Copy prompt` visible after the final swipe. This was treated as a stress-signal gap, not a product-code fix in this documentation-only task. |
| Documented direct `ACTION_PROCESS_TEXT` launch plus `npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml` using the existing README/E2E M16 payload | Passed | Android reported a cold `.ProcessTextPopupActivity` launch and Maestro completed all native popup polish assertions, including visible `Copy prompt` and `Share`. |
| `git diff --check` | Passed | Completed after the documentation update with no output. |

### Automated readiness status

- TypeScript, lint, unit tests, Expo prebuild config loading, and Android debug build are passing for this pass.
- The local Android config plugin still loads through Expo config, but this pass did not run destructive prebuild/regeneration or compare generated Android output.
- Existing Maestro coverage remains useful for direct native popup launch and React Native product flows. This pass reran the native popup polish smoke directly against an installed development build.

### Runtime and manual readiness status

- Direct native popup runtime smoke passed with the documented M16 native-popup Maestro setup on `Pixel_8_API_35` / Android 15.
- A more aggressive final-readiness direct payload exposed that the current Maestro swipe/assertion can fail to make `Copy prompt` visible after generated prompt creation. This does not invalidate the documented M16 pass, but it should be treated as a remaining long-content/readiness gap before broader release claims.
- No source-app contextual-menu manual testing was rerun in this pass. Source-app support remains based on `docs/MANUAL_TEST_RESULTS.md`, where the latest Milestone 18 record explicitly did not rerun Chrome/third-party source-app checks.
- Clipboard payloads, Android share payloads, and AI target handoff payloads were not tapped or revalidated in this pass.
- Screenshot/demo claims remain sourced from `docs/DEMO_NOTES.md`; no new screenshots were captured here.

### Final pass known gaps

- Public/demo-candidate confidence still needs a fresh manual source-app pass from Chrome or another reliable app, including app icon launch, cold selected-text launch, and already-running selected-text launch.
- Copy prompt, More apps/share payload, and AI target handoff payloads should be rechecked manually before any public demo that shows those actions.
- The extra-long final-readiness E2E payload failure was followed up with a focused extra-long action-reachability Maestro flow and classified as E2E gesture fragility / non-reproduced environment flake rather than a confirmed native layout bug. Broader long-text confidence still benefits from manual checks with real source-app selections before public demo claims.
- Full regenerated-output validation for the local config plugin remains open: temporary prebuild, generated-file comparison, Android build, install, and E2E from regenerated output.
- Store publishing, signing, release automation, app icon/store asset polish, and broader device/source-app matrix testing remain out of this MVP readiness pass.

## Release-readiness checklist

### Documentation

- [x] README explains the product flow, hybrid architecture, local-first privacy stance, setup commands, and known limitations.
- [x] Demo notes exist in `docs/DEMO_NOTES.md`.
- [x] Manual Android validation status is consolidated in `docs/MANUAL_TEST_RESULTS.md`.
- [x] Technical design documents native popup, React Native, shared SQLite, handoff, and privacy constraints.
- [x] Add dated release-candidate notes before any public demo or published build.
- [x] Update known limitations after each manual validation pass.

### Automated checks

Run the automated release-readiness gate before a release candidate or portfolio recording:

npm run release:readiness

The gate writes:

- `.ai/reports/latest-validation.md`
- `.ai/reports/latest-validation.json`
- `.ai/reports/latest-release-readiness.md`

The gate runs deterministic local validation, Expo config checks, Android debug build checks, `git diff --check`, validation report generation, and a selected native popup Maestro smoke when exactly one Android device/emulator and Maestro are available. It installs the debug APK on that selected device/emulator for the direct native popup smoke. If device/emulator smoke is unavailable or intentionally skipped, the report records that gap honestly.

To produce the automated report without device/emulator smoke:

npm run release:readiness -- --skip-e2e

Passing this gate is not app-store readiness. The manual Android/source-app matrix below remains required before public demo or release claims.

For narrower manual checks, these commands remain useful:

npm run typecheck

npm run lint

npm run test

For native Android build health:

cd android && ./gradlew :app:assembleDebug

For Maestro coverage, install an Android development build first and follow `e2e/maestro/README.md`. The current useful smoke set includes:

- `e2e/maestro/process-text-happy.yaml`
- `e2e/maestro/process-text-empty.yaml`
- `e2e/maestro/process-text-long.yaml`
- `e2e/maestro/native-popup-m16-polish.yaml`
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
- Native popup reads persisted AI target enabled settings when shared SQLite settings are available, but target-specific handoff behavior remains limited and best-effort.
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

Automated guarded regeneration validation:

npm run validate:android:regeneration

This runs `scripts/validate-android-regeneration.sh`, which creates a temporary copy outside the main working tree, runs `npx expo prebuild --clean --no-install --platform android` only in that temporary copy, verifies generated manifest/resources/Kotlin contract, compares generated Kotlin files against `plugins/android/`, and runs an Android debug build from regenerated output by default.

For a faster contract-only smoke that skips the regenerated Gradle build:

npm run validate:android:regeneration -- --skip-build

Optional regenerated-output runtime validation:

npm run validate:android:regeneration -- --run-e2e

Guarded regeneration workflow for manual review:

1. Run `npm run validate:android:regeneration` from the main repository root.
2. If investigating drift, rerun with `--keep-temp` and inspect the reported temporary copy.
3. Compare generated native behavior against this document and `docs/TECHNICAL_DESIGN.md`.
4. Install the regenerated development build if needed.
5. Run direct native popup Maestro smoke flows.
6. Record any drift before changing the main working tree.

Guardrails:

- Do not run destructive `expo prebuild --clean` in the main working tree.
- Do not remove checked-in native files until the plugin workflow is proven by a temporary regeneration pass.
- Do not broaden into iOS support.
- Do not add telemetry, backend, cloud sync, model APIs, or auto-submit behavior.
- Keep the native popup path local-first and user-mediated.

## Open release-readiness gaps

- A guarded native-regeneration validation script now exists and can compare generated manifest/resources/Kotlin contract plus run a regenerated Android debug build from a temporary copy. Install and E2E validation from regenerated output remain optional via `--run-e2e` and should be recorded when performed.
- Current runtime builds still use checked-in `android/` files; the config-plugin workflow should remain validated before relying on regenerated output for release candidates.
- A public release candidate should rerun a complete manual Android source-app matrix and record current device/build details.
- Native popup reads persisted AI target enabled settings, but Claude/Gemini handoff remain guarded placeholders and direct AI-app behavior remains target-dependent.
- Native popup does not write history.
- Some recorded manual validation passes lack exact device/source-app/build details.
- The 2026-06-05 final-readiness pass found that an extra-long direct native popup Maestro payload can fail to reveal `Copy prompt` after the existing swipe, even though the documented M16 native-popup smoke payload passed. A focused extra-long action-reachability E2E flow now covers this path with stronger scroll gestures.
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

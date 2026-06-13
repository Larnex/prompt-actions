# Demo Notes and Known Limitations

## Demo story

Prompt Actions is an Android-first utility for people who often send selected text to AI apps. The demo should show the core idea: reusable prompt templates turn selected text into a structured prompt without sending anything off-device automatically.

Audience framing:

- For product reviewers: emphasize the fast contextual flow and local-first privacy model.
- For engineering reviewers: emphasize the hybrid architecture: Kotlin for selected-text speed, React Native for management UI, and shared SQLite for local data.
- For portfolio/interview use: emphasize scoped MVP decisions, explicit fallbacks, and honest Android platform limitations.

One-sentence pitch:

Select text anywhere Android exposes process-text actions, tap `Prompt Actions`, choose a reusable template, then copy/share or hand off the generated prompt to an AI app under user control.

## Polished native popup screenshots

These screenshots show the current polished native popup from a direct emulator `ACTION_PROCESS_TEXT` launch. They are useful for portfolio/readme review, but they do not prove third-party source-app context-menu exposure; source-app support remains manual and app-dependent.

Launch context used for both screenshots:

- Date: 2026-06-05.
- Device: `emulator-5554` Android development build.
- Source: direct adb launch of `com.promptactions.app/.ProcessTextPopupActivity` with `android.intent.action.PROCESS_TEXT` and a sample selected-text extra.
- App state: cleared before launch so the fallback native templates were shown.

### Template picker state

![Polished native popup template picker](assets/native-popup-polished-template-picker.png)

Shows the dialog-style native popup with the product header, selected-text preview, compact template rows with local icons, and the `Manage templates` action. This screenshot validates visual/demo state only; it does not validate a real source app exposing `Prompt Actions`.

### Generated prompt and handoff state

![Polished native popup generated prompt](assets/native-popup-polished-generated-prompt.png)

Shows the generated-prompt state after selecting `Summarize`, including the visible back affordance, generated prompt preview, AI handoff row, and user-mediated `Copy prompt` / `Share` actions. This screenshot does not validate clipboard payloads, share payloads, or AI target behavior; see `MANUAL_TEST_RESULTS.md` for what was actually run.

The current Milestone 18 runtime record is in `docs/MANUAL_TEST_RESULTS.md` under `Milestone 18 native popup validation — 2026-06-05`. That pass used direct `ACTION_PROCESS_TEXT` plus Maestro for the polished popup smoke and recorded source-app checks as not run for that dated pass.

## Suggested live demo sequence

Before starting, use a supported Android emulator or physical device with an installed Expo development build. Expo Go is not valid for this native integration.

1. Open a supported source app, preferably Chrome or another source app previously known to expose `ACTION_PROCESS_TEXT`.
2. Select a short paragraph of text.
3. Tap `Prompt Actions` in the Android selected-text contextual menu.
4. Show the native Kotlin popup receiving the selected text.
5. Choose a template such as `Summarize` or `Explain in simple terms`.
6. Show the generated prompt preview and point out `{{selection}}` replacement.
7. Tap `Copy prompt` or `More apps` to show explicit user-mediated handoff.
8. If ChatGPT is installed and appropriate for the demo, show the copy/open fallback path, then stop before manual submission.
9. Launch the app from the app icon and show that the React Native full app opens, not the native popup.
10. Show template management: create or edit a template, toggle popup visibility, and explain that the native popup reads enabled templates from shared SQLite.
11. Show local history only after explicitly saving a generated prompt in the React Native full app.
12. Show settings/reset defaults briefly if time allows.

Keep the demo focused. Do not try to prove every source app supports the contextual menu during a live presentation.

## Suggested demo video outline

A short recorded demo can be 60-90 seconds:

1. Title card: `Prompt Actions — Android selected text to reusable AI prompts`.
2. Native contextual flow: select text, tap `Prompt Actions`, choose a template, preview generated prompt.
3. User control: tap Copy or More apps; note there is no auto-submit.
4. Full app management: show React Native template management/history/settings surface.
5. Optional screenshot card: show the two polished popup screenshots above if a live source-app text-selection demo is risky.
6. Architecture callout: Kotlin popup + React Native app + shared SQLite.
7. Limitations card: source-app support varies; Expo development build required; AI handoff behavior varies by target app.

Optional longer version:

- Include one Maestro or adb-launched native popup smoke test to show repeatable validation.
- Include a brief comparison between normal app launch and selected-text popup launch.

## Pre-demo checklist

Use existing docs for detailed commands instead of treating this file as the source of truth:

- Read setup and validation commands in `README.md` and `docs/DEBUGGING.md`.
- Install dependencies with `npm install` if needed.
- Start Metro with `npm run start` for React Native development-build flows.
- Install/run the Android development build with `npm run android`.
- If using Maestro React Native flows, set up adb reverse as described in `e2e/maestro/README.md`.
- If using native popup Maestro flows, launch `ProcessTextPopupActivity` with the adb `ACTION_PROCESS_TEXT` intent first, then run the matching Maestro flow.
- Use `docs/MANUAL_TEST_RESULTS.md` for the recorded source-app support matrix and validation caveats.
- Keep a reliable source app ready. Recorded good source-app candidates include Chrome, Firefox, Samsung Internet, Brave, Edge, and a plain text editor.

Recommended pre-demo checks:

- App icon opens the React Native full app.
- A supported source app shows `Prompt Actions` after text selection.
- Native popup opens from selected text and receives the current selection.
- Template selection generates a prompt.
- Copy prompt and More apps are reachable.
- No content is sent to an AI app unless you explicitly choose a handoff action.

## Privacy and user-control talking points

- Selected text stays local inside the app until the user explicitly copies, shares, or hands off the generated prompt.
- The app does not call OpenAI, Claude, Gemini, or any model API.
- There is no backend, account, cloud sync, telemetry, analytics, or automatic network submission in the MVP.
- AI app handoff is a user-mediated fallback flow, not automation.
- The app never auto-submits a prompt into ChatGPT or another AI app.
- Copy/share/AI handoff actions use the full generated prompt after explicit user action.

## Known limitations and caveats

### Android source-app support varies

`ACTION_PROCESS_TEXT` availability is controlled by the source app and Android text-selection UI. The app cannot force every source app to show `Prompt Actions`.

Recorded manual results currently show good support in several browsers and a plain text editor. Some apps, including Gmail, Google Keep, Google Docs, PDF readers, Messages, and Reddit, did not expose the desired standard selected-text flow in recorded tests. See `docs/MANUAL_TEST_RESULTS.md` for the full matrix.

### Expo Go is not a validation target

The selected-text flow depends on native Android manifest/activity behavior. Use an Expo development build installed on an emulator or physical Android device.

### AI handoff behavior is best-effort

Direct AI-app handoff behavior can vary by installed app, Android version, and target-app support. Copy prompt and Android More apps/share are the reliable fallback paths.

Current native AI status:

- ChatGPT has an implemented copy/open fallback path when available.
- Claude and Gemini remain guarded placeholder behavior when detected.
- Native popup reads persisted enabled AI target settings when shared SQLite settings are available and falls back safely when they are not.

### Native popup does not write history yet

React Native local history exists for explicit full-app saves. The native selected-text popup does not currently write prompt history rows.

### Validation is split between automated and manual checks

Maestro covers direct native popup launches and React Native product flows, but it does not automate selecting text inside third-party source apps. Source-app contextual-menu exposure remains manual validation.

Manual records are useful but have some gaps, including missing device/source-app details for a few user-reported passes. Use `docs/MANUAL_TEST_RESULTS.md` as the authoritative record of what has and has not been manually validated.

### Native Android reproducibility after prebuild

Native Android files are checked in directly, and the repository includes a local Expo config plugin for native Android reproducibility. Future native changes still need to keep checked-in Android files and `plugins/android/` templates aligned.

### MVP platform scope

iOS, backend services, user accounts, cloud sync, public prompt marketplace, model execution, direct AI automation, and auto-submit behavior are out of scope for the MVP.

## Links

- README and setup summary: `../README.md`
- Product requirements: `PRD.md`
- Technical design: `TECHNICAL_DESIGN.md`
- Debugging and validation commands: `DEBUGGING.md`
- Manual validation record: `MANUAL_TEST_RESULTS.md`
- Maestro E2E notes: `../e2e/maestro/README.md`
- Native popup ADR: `adr/2026-06-04-use-native-kotlin-contextual-popup.md`
- Shared SQLite ADR: `adr/2026-06-04-use-sqlite-for-shared-local-storage.md`

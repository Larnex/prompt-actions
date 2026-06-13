# Task 010: Add Process Text Popup Activity Shell

## Goal

Add a minimal native Kotlin popup Activity shell that can be built and launched internally, without routing Android selected-text intents to it yet.

## Context

The completed Android process-text spike currently routes `ACTION_PROCESS_TEXT` to React Native `MainActivity`. The updated PRD and ADR `docs/adr/2026-06-04-use-native-kotlin-contextual-popup.md` require a dedicated native Kotlin contextual popup for the selected-text workflow.

This task is the first small step in that pivot. It creates the native Activity shell only. Task 011 will move the `ACTION_PROCESS_TEXT` intent filter from `MainActivity` to this popup Activity.

## Scope

### In Scope

- Add a minimal Kotlin Activity for the contextual popup shell, likely `ProcessTextPopupActivity`.
- Register the Activity in `AndroidManifest.xml` without moving the existing `ACTION_PROCESS_TEXT` intent filter yet.
- Keep `MainActivity` as the launcher and current process-text target for now.
- Display a minimal native placeholder UI such as app title and a short message that this is the native popup shell.
- Keep the Activity implementation small and dependency-free.
- Ensure the Android project builds.

### Out of Scope

- Moving `ACTION_PROCESS_TEXT` routing away from `MainActivity`.
- Reading or displaying selected text in the popup.
- Dialog-style theme/window polish.
- Dismiss/back behavior beyond default Activity behavior.
- Template list UI.
- Prompt generation or `{{selection}}` rendering.
- Copy/share actions.
- AI target picker or ChatGPT handoff.
- Shared storage, template persistence, history, settings, or template CRUD.
- React Native UI changes.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, auto-submit behavior, iOS behavior, or new dependencies.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/`, inspect first
- `android/app/src/main/AndroidManifest.xml`, inspect first
- `android/app/src/main/res/values/strings.xml`, only if a small string resource is needed
- `android/app/src/main/res/values/styles.xml`, inspect only; do not add dialog styling in this task unless required for build correctness
- `docs/TECHNICAL_DESIGN.md`, only if a concise factual status note is necessary after implementation

## Forbidden Files

- `App.tsx`
- `src/`
- `ios/`
- `package.json`
- Package-manager lockfiles
- `app.json` or `app.config.ts`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Existing task files except this task if recording implementation notes is explicitly needed
- Storage, history, backend, telemetry, analytics, OpenAI API, secret, token, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: keep changes small, inspect files before editing, and do not broaden scope.
- Follow `docs/TECHNICAL_DESIGN.md`: native popup is Kotlin-first and should not require React Native bridge startup for the eventual selected-text flow.
- Do not change the selected-text behavior yet. The manifest `ACTION_PROCESS_TEXT` intent filter should remain on `MainActivity` until task 011.
- If declaring the new Activity in `AndroidManifest.xml`, do not add an `ACTION_PROCESS_TEXT` intent filter in this task.
- The Activity can use basic Android SDK views programmatically to avoid new XML layout files unless a layout file is clearly simpler.
- Do not add dependencies.
- Do not remove or refactor `ProcessTextHandoffModule`, `ProcessTextHandoffPackage`, or `MainActivity` selected-text handling in this task.
- Privacy must remain unchanged: selected text must not be sent anywhere, and this task should not read selected text yet.

## Acceptance Criteria

- [ ] A new Kotlin popup Activity shell exists.
- [ ] The new Activity is declared in `AndroidManifest.xml` if needed for Android build/runtime correctness.
- [ ] The existing `ACTION_PROCESS_TEXT` intent filter remains on `MainActivity`.
- [ ] The app launcher remains `MainActivity`.
- [ ] The popup Activity shell shows a minimal native placeholder UI if launched directly/internal-only.
- [ ] No selected-text parsing is moved or added to the popup Activity.
- [ ] No templates, prompt generation, copy/share, AI handoff, storage, backend, telemetry, OpenAI API, direct ChatGPT automation, auto-submit, or iOS behavior is added.
- [ ] Native Android changes are small and isolated.
- [ ] Android debug build succeeds.

## Commands To Run

Inspect `package.json` first if command context is unclear. Expected commands:

- `cd android && ./gradlew :app:assembleDebug`

Optional, only if the implementer wants to verify the existing JavaScript checks were not affected:

- `npm run typecheck`
- `npm run lint`
- `npm run test`

Run `npm run android` only if installing/running the app on an emulator or device is useful. Do not claim manual Android validation unless it actually happened.

## Manual Test Checklist

- [ ] If an Android emulator/device is available, install/run the app only if needed for confidence.
- [ ] Confirm normal app icon launch still opens the React Native app.
- [ ] Confirm this task did not intentionally change the selected-text menu behavior.
- [ ] If the new Activity is launched manually/internal-only, confirm the minimal native placeholder appears.
- [ ] Confirm no template picker, prompt generation, copy/share, or AI handoff UI appears in the new Activity yet.
- [ ] Confirm no selected text is sent to any backend, telemetry service, OpenAI API, or other third party.
- [ ] Record whether manual Android testing was performed; otherwise state it was not run.

## Risks

- Accidentally moving the `ACTION_PROCESS_TEXT` intent filter in this task would broaden scope and make validation harder.
- Adding a new Activity without a correct manifest declaration may fail Android build/runtime checks.
- Overbuilding the shell UI could duplicate future task scope for dialog theme, selected-text states, or template UI.
- Direct native changes may need a future reproducibility plan if Expo prebuild regeneration becomes routine.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

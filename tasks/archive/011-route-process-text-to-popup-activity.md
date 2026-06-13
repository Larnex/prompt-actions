# Task 011: Route Process Text to Popup Activity

## Goal

Route Android `ACTION_PROCESS_TEXT` selected-text intents to `ProcessTextPopupActivity` while keeping normal app launcher startup on React Native `MainActivity`.

## Context

Task 010 added `ProcessTextPopupActivity` as a minimal native Kotlin Activity shell and declared it in the manifest. The selected-text spike still routes `ACTION_PROCESS_TEXT` to `MainActivity`, which opens the React Native shell.

This task moves only the Android selected-text entry route to the native popup Activity. It should prove that tapping `Prompt Actions` from Android's selected-text menu opens the native popup shell instead of the React Native app, without adding selected-text rendering, templates, copy/share, or handoff behavior yet.

## Scope

### In Scope

- Move the `ACTION_PROCESS_TEXT` / `text/plain` intent filter from `MainActivity` to `ProcessTextPopupActivity`.
- Keep one selected-text menu item labelled `Prompt Actions`.
- Keep `MainActivity` as the app launcher and React Native full-app entry.
- Keep `MainActivity` deep-link/dev-client behavior intact.
- Add minimal intent handling in `ProcessTextPopupActivity` only if needed to safely accept process-text launches.
- Preserve selected-text privacy: do not send selected text anywhere.
- Validate Android build.
- If an emulator/device is available, manually validate selected-text routing and normal launcher routing.

### Out of Scope

- Displaying selected text in the popup UI.
- Empty/long selected-text UI states beyond safe non-crashing launch behavior.
- Dialog-style theme/window polish.
- Custom dismiss/back behavior.
- Template list UI.
- Prompt generation or `{{selection}}` rendering.
- Copy/share actions.
- AI target picker or ChatGPT handoff.
- Shared storage, template persistence, history, settings, or template CRUD.
- React Native UI changes.
- Removing `ProcessTextHandoffModule` or broad refactoring of the old React Native selected-text debug path.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, auto-submit behavior, iOS behavior, or new dependencies.

## Allowed Files

- `android/app/src/main/AndroidManifest.xml`, inspect first
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/java/com/promptactions/app/MainActivity.kt`, inspect first; only edit if needed to remove now-unused process-text handling after confirming scope
- `android/app/src/main/res/values/strings.xml`, inspect first only if label behavior needs confirmation
- `docs/TECHNICAL_DESIGN.md`, only for a concise factual status update after implementation
- `docs/DEBUGGING.md`, only for concise validation/routing notes after implementation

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
- Storage, history, backend, telemetry, analytics, OpenAI API, secret, token, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: inspect files before editing, keep changes small, and do not broaden scope.
- Follow `docs/TECHNICAL_DESIGN.md`: `MainActivity` is the React Native full-app launcher; the native popup Activity is the target selected-text entry.
- Move the existing process-text intent filter; do not create a second selected-text entry.
- The process-text intent filter should keep:
  - action: `android.intent.action.PROCESS_TEXT`
  - category: `android.intent.category.DEFAULT`
  - MIME type: `text/plain`
  - label: `@string/process_text_action_name`
- `ProcessTextPopupActivity` must be exported if it has an external intent filter. Keep exported state consistent with Android manifest requirements.
- Do not add templates, selected-text display, prompt generation, copy/share, or AI handoff.
- It is acceptable for the popup to continue showing the placeholder shell in this task.
- If selected text is read only for safety/logical checks, do not display, persist, upload, log sensitive content, or pass it to React Native in this task.
- Do not add dependencies.

## Acceptance Criteria

- [ ] `ACTION_PROCESS_TEXT` / `text/plain` intent filter is registered on `ProcessTextPopupActivity`.
- [ ] `ACTION_PROCESS_TEXT` / `text/plain` intent filter is no longer registered on `MainActivity`.
- [ ] The selected-text menu still uses one `Prompt Actions` entry.
- [ ] `MainActivity` remains the app launcher.
- [ ] Existing launcher and Expo dev-client/deep-link intent filters on `MainActivity` remain intact.
- [ ] `ProcessTextPopupActivity` can be launched by Android process-text intents without crashing.
- [ ] The popup still shows only the minimal native placeholder shell.
- [ ] No selected-text display, templates, prompt generation, copy/share, AI handoff, storage, backend, telemetry, OpenAI API, direct ChatGPT automation, auto-submit, or iOS behavior is added.
- [ ] Android debug build succeeds.
- [ ] Manual Android validation is either completed and described, or explicitly reported as not run.

## Commands To Run

Inspect `package.json` first if command context is unclear. Expected command:

- `cd android && ./gradlew :app:assembleDebug`

Optional, if native changes may have affected the broader project unexpectedly:

- `npm run typecheck`
- `npm run lint`
- `npm run test`

Use `npm run android` only when installing/running on an emulator or device for manual validation. Do not claim manual Android validation unless it actually happened.

## Manual Test Checklist

On an Android emulator or physical device, if available:

- [ ] Build/install the development build.
- [ ] Launch the app from the app icon and confirm React Native `MainActivity` opens.
- [ ] Select text in a supported app, such as Chrome or another text app.
- [ ] Confirm the contextual selected-text menu shows one `Prompt Actions` entry.
- [ ] Tap `Prompt Actions` and confirm the native popup placeholder opens, not the React Native shell.
- [ ] Confirm the popup does not crash on cold start.
- [ ] Repeat with the app already running if feasible.
- [ ] Confirm no selected text is displayed yet in the popup.
- [ ] Confirm no template picker, prompt generation, copy/share, or AI handoff UI appears.
- [ ] Confirm no selected text is sent to any backend, telemetry service, OpenAI API, or other third party.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Moving the intent filter incorrectly could remove `Prompt Actions` from the selected-text menu.
- Leaving process-text filters on both Activities could create duplicate or ambiguous selected-text entries.
- Setting `android:exported` incorrectly on the popup Activity could break Android builds or external intent launch.
- Accidentally removing launcher or Expo dev-client/deep-link filters from `MainActivity` could break normal app startup.
- Manual selected-text behavior varies by Android version and source app, so emulator/device validation may not cover every app.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 012: Add Popup Dialog Theme and Dismiss Behavior

## Goal

Make `ProcessTextPopupActivity` appear and behave like a lightweight contextual dialog instead of a full-screen Activity, while preserving current process-text routing.

## Context

Task 010 added a minimal native `ProcessTextPopupActivity` shell. Task 011 moved the Android `ACTION_PROCESS_TEXT` route from React Native `MainActivity` to `ProcessTextPopupActivity`.

The current popup shell is intentionally minimal and may appear full-screen. The PRD and technical design call for a lightweight native Kotlin contextual popup that feels closer to a utility dialog than a full app launch. This task adds only dialog-style presentation and safe dismiss behavior. Selected-text display, template UI, prompt generation, copy/share, and AI handoff remain future tasks.

## Scope

### In Scope

- Add a dialog-style theme or window configuration for `ProcessTextPopupActivity`.
- Keep `ProcessTextPopupActivity` as the `ACTION_PROCESS_TEXT` target.
- Keep `MainActivity` as the app launcher and React Native full-app entry.
- Make the popup visually bounded instead of full-screen where Android/device behavior allows.
- Add safe dismiss behavior:
  - Back button closes the popup.
  - Outside-tap dismissal may be enabled if compatible with the chosen Activity/dialog approach.
- Keep placeholder content only.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate popup shape and dismiss behavior.

### Out of Scope

- Displaying selected text in the popup UI.
- Empty or long selected-text state handling.
- Template list UI.
- Prompt generation or `{{selection}}` rendering.
- Copy/share actions.
- AI target picker or ChatGPT handoff.
- Shared storage, template persistence, history, settings, or template CRUD.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, auto-submit behavior, iOS behavior, or new dependencies.

## Allowed Files

- `android/app/src/main/AndroidManifest.xml`, inspect first
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/res/values/styles.xml`, inspect first
- `android/app/src/main/res/values/colors.xml`, inspect first only if needed for a small theme/style value
- `android/app/src/main/res/values/strings.xml`, inspect first only if a small label/content string is needed
- `docs/TECHNICAL_DESIGN.md`, only for a concise factual status update after implementation
- `docs/DEBUGGING.md`, only for concise validation/dismiss notes after implementation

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
- Follow `docs/TECHNICAL_DESIGN.md`: `ProcessTextPopupActivity` is the native selected-text entry; `MainActivity` remains the React Native full app launcher.
- Prefer a documented Android theme/window approach over custom hacks.
- Do not add dependencies.
- Do not add selected-text display or read selected-text contents for UI in this task.
- Do not change the `ACTION_PROCESS_TEXT` routing added in Task 011.
- Keep the current placeholder content simple. Any visual polish should be limited to what is necessary to make the Activity behave like a dialog.
- Make sure dismissal does not route selected text anywhere or start React Native.
- Manual Android behavior may vary by API level and device; document what was actually tested.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity` uses a dialog-style theme or equivalent window behavior.
- [ ] Popup no longer presents as a normal full-screen app screen on supported Android environments.
- [ ] Back button dismisses the popup safely.
- [ ] Outside-tap dismissal is either implemented and verified, or explicitly documented as deferred/not supported by the chosen approach.
- [ ] `ACTION_PROCESS_TEXT` remains registered only on `ProcessTextPopupActivity`.
- [ ] `MainActivity` remains the launcher and keeps its Expo dev-client/deep-link intent filters.
- [ ] Popup still shows only minimal placeholder content.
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
- [ ] Launch the app from the app icon and confirm React Native `MainActivity` still opens.
- [ ] Select text in a supported app, such as Chrome or another text app.
- [ ] Tap `Prompt Actions` and confirm the native popup opens.
- [ ] Confirm the popup appears dialog-like or bounded, not as a normal full-screen app screen, where supported.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm the popup still does not display selected text.
- [ ] Confirm no template picker, prompt generation, copy/share, or AI handoff UI appears.
- [ ] Confirm no selected text is sent to any backend, telemetry service, OpenAI API, or other third party.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Dialog-style Activity behavior can vary by Android API level, OEM, and source app task behavior.
- Incorrect theme/window flags could make the popup hard to read, incorrectly sized, or still full-screen.
- Incorrect manifest edits could break selected-text routing or normal launcher startup.
- Over-polishing the placeholder UI could overlap with later template/UI tasks.
- Outside-tap dismissal may not behave consistently for Activity-based dialogs and may need to be deferred.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

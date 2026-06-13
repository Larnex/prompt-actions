# Task 013: Handle Empty and Long Selected Text States

## Goal

Make `ProcessTextPopupActivity` safely parse selected text and show minimal bounded native UI states for missing, whitespace-only, normal, and long selected text.

## Context

Tasks 010–012 created `ProcessTextPopupActivity`, routed Android `ACTION_PROCESS_TEXT` to it, and made it behave like a lightweight dialog with safe dismiss behavior.

The PRD and technical design require the native popup to receive selected text without crashing, treat empty or whitespace-only text as a safe empty-selection state, and avoid letting long selected text break the popup layout. This task adds only selected-text state handling and minimal local UI feedback. Template choices, prompt generation, copy/share, and AI handoff remain future tasks.

## Scope

### In Scope

- Read selected text from `Intent.EXTRA_PROCESS_TEXT` in `ProcessTextPopupActivity`.
- Read `Intent.EXTRA_PROCESS_TEXT_READONLY` if useful for local state/debug display, without changing behavior based on it yet.
- Treat missing, empty, and whitespace-only selected text as an explicit empty-selection state.
- Show a concise empty-state message when there is no usable selected text.
- Show a concise success/state message when selected text is received.
- If displaying selected text for validation, show only a bounded/truncated preview with line limits or scrolling so long text cannot break the dialog.
- Keep the popup dialog-style and dismiss behavior from Task 012 intact.
- Keep `ProcessTextPopupActivity` as the only `ACTION_PROCESS_TEXT` target.
- Keep `MainActivity` as the launcher and React Native full-app entry.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate missing/empty, normal, and long selected-text cases.

### Out of Scope

- Template list UI.
- Hardcoded template choices.
- Prompt generation or `{{selection}}` rendering.
- Copy/share actions.
- AI target picker or ChatGPT handoff.
- Persisting selected text.
- Shared storage, template persistence, history, settings, or template CRUD.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text contents.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, auto-submit behavior, iOS behavior, or new dependencies.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/AndroidManifest.xml`, inspect first; edit only if required to preserve current process-text routing or launch behavior
- `android/app/src/main/res/values/strings.xml`, inspect first if adding small user-visible text resources
- `android/app/src/main/res/values/styles.xml`, inspect first; edit only if needed to preserve bounded dialog layout
- `docs/TECHNICAL_DESIGN.md`, only for a concise factual status update after implementation
- `docs/DEBUGGING.md`, only for concise validation notes after implementation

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
- Use Android's documented process-text extras:
  - `Intent.EXTRA_PROCESS_TEXT`
  - `Intent.EXTRA_PROCESS_TEXT_READONLY`
- Convert selected text from `CharSequence` to `String` locally.
- Preserve original selected-text whitespace in memory for future tasks, but use `trim()` or equivalent only to decide whether the state is empty.
- Do not persist selected text.
- Do not log selected text contents.
- Do not pass selected text to React Native.
- Do not send selected text to any network, backend, telemetry service, OpenAI API, or other third party.
- Keep the placeholder UI simple. This task may add only enough UI to prove text state handling and long-text bounds.
- Prefer native Android SDK views already in use. Do not add dependencies or new UI frameworks.
- For long text, cap preview length and/or constrain preview height; the dialog must remain dismissible.
- Make sure Back and outside-tap dismissal from Task 012 still close the popup safely.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity` reads `Intent.EXTRA_PROCESS_TEXT` safely.
- [ ] Missing `Intent.EXTRA_PROCESS_TEXT` does not crash the popup.
- [ ] Empty string selected text does not crash the popup.
- [ ] Whitespace-only selected text is treated as an empty-selection state.
- [ ] Empty-selection UI is concise and local-only.
- [ ] Non-empty selected text shows a concise received/preview state.
- [ ] Long selected text cannot make the dialog full-screen or unusable on supported Android environments.
- [ ] Any selected-text preview is bounded/truncated or otherwise constrained.
- [ ] Selected text is not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service.
- [ ] Popup still shows no template picker, prompt generation, copy/share, AI handoff, storage, backend, telemetry, OpenAI API, direct ChatGPT automation, auto-submit, or iOS behavior.
- [ ] `ACTION_PROCESS_TEXT` remains registered only on `ProcessTextPopupActivity`.
- [ ] `MainActivity` remains the launcher and keeps its Expo dev-client/deep-link intent filters.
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
- [ ] Select normal text in a supported app, such as Chrome or another text app.
- [ ] Tap `Prompt Actions` and confirm the native dialog-style popup opens.
- [ ] Confirm the popup shows a concise selected-text received/preview state.
- [ ] Select a very long text passage and confirm the popup remains bounded and dismissible.
- [ ] If possible, launch `ProcessTextPopupActivity` with a missing or empty process-text extra and confirm the empty state appears without crashing.
- [ ] If possible, launch with whitespace-only selected text and confirm it uses the empty state.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm no template picker, prompt generation, copy/share, or AI handoff UI appears.
- [ ] Confirm no selected text is logged, persisted, sent to React Native, sent to a backend, telemetry service, OpenAI API, or other third party.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Android source apps may not expose empty or whitespace-only process-text actions, so those cases may need direct intent testing.
- Long selected text can easily make a dialog Activity feel full-screen if preview height is not constrained.
- Displaying too much selected text may expose sensitive content during demos or screenshots.
- Incorrect intent parsing could crash on missing extras or unexpected `CharSequence` values.
- Overbuilding this state UI could overlap with the next template-list task.
- Manual selected-text behavior can vary by Android API level, OEM, and source app.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

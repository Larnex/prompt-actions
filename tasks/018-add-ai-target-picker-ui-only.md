# Task 018: Add AI Target Picker UI Only

## Goal

Add a native AI-focused handoff picker UI to the process-text popup after a prompt is generated, without implementing target-specific AI app handoff logic yet.

## Context

Tasks 010–017 created the native Kotlin `ProcessTextPopupActivity`, routed Android `ACTION_PROCESS_TEXT` to it, added dialog-style dismiss behavior, handled empty/long selected text, showed hardcoded templates, rendered prompts with Kotlin `{{selection}}` replacement, and added native Copy and More apps/share fallback actions.

This task starts Milestone 6 from `docs/IMPLEMENTATION_PLAN.md`. It depends on Task 017 because the AI picker must keep the existing copy/share fallbacks available while adding UI for future AI handoff options. The PRD requires an AI-focused picker with options like ChatGPT, Claude, Gemini, Copy prompt, and More apps, but target-specific handoff behavior belongs to later tasks.

## Scope

### In Scope

- Add an AI-focused picker section to `ProcessTextPopupActivity` after a valid generated prompt exists.
- Show UI options for:
  - `Send to ChatGPT`
  - `Send to Claude`
  - `Send to Gemini`
  - `Copy prompt`
  - `More apps`
- Keep existing native Copy prompt behavior working.
- Keep existing native More apps/share behavior working.
- For ChatGPT, Claude, and Gemini rows/buttons, add UI-only guarded feedback such as `Coming soon` or `Target handoff is not implemented yet`.
- Keep AI target options hidden, disabled, or safely guarded before a prompt is generated.
- Guard against empty or whitespace-only generated prompt content.
- Preserve selected-text empty-state behavior.
- Preserve selected-text and generated-prompt bounded preview behavior.
- Keep `ACTION_PROCESS_TEXT` routed to `ProcessTextPopupActivity` only.
- Keep `MainActivity` as the normal React Native launcher.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate the picker UI from the selected-text popup.

### Out of Scope

- ChatGPT, Claude, Gemini, or other target-specific handoff implementation.
- Package visibility queries or AI app package-name checks.
- Opening ChatGPT, Claude, Gemini, or any AI app directly.
- Copy-then-open-app fallback behavior for AI targets.
- Direct `ACTION_SEND` to a specific AI app package.
- Undocumented deep links.
- Auto-submit or accessibility automation.
- Prompt editing.
- Persisting templates, selected text, generated prompts, history, AI targets, or settings.
- Shared storage or template loading from React Native/TypeScript.
- Template CRUD, favorites, search, grouping, enable/disable, or reordering.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text or generated prompt contents.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, iOS behavior, new dependencies, broad Android permissions, or secret/local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/res/values/strings.xml`, inspect first if adding or changing small user-visible strings
- `android/app/src/main/res/values/styles.xml`, inspect first; edit only if required to preserve bounded dialog layout
- `android/app/src/main/AndroidManifest.xml`, inspect only; edit only if required to confirm or preserve current routing behavior
- `docs/TECHNICAL_DESIGN.md`, only for a concise factual status update after implementation
- `docs/DEBUGGING.md`, only for concise validation notes after implementation

Use inspect first if adding any small native resource file not listed above.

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

- Follow `AGENTS.md`: read this task first, inspect existing files before editing, keep changes small, and do not broaden scope.
- Follow `docs/PRD.md`: selected text must stay local unless the user explicitly copies, shares, or hands it off to another app. This task only adds visible handoff choices; AI app handoff is not implemented yet.
- Follow `docs/TECHNICAL_DESIGN.md`: the native popup should provide an AI-focused picker, but direct target handoff must be layered and safe in later tasks.
- Prefer simple Android SDK views already used in `ProcessTextPopupActivity`; do not add Jetpack Compose, XML layout complexity, or new dependencies.
- The picker should appear only after a template has generated a non-blank prompt.
- Reuse the existing full generated prompt state for Copy prompt and More apps actions. Do not use bounded/truncated preview text for those actions.
- It is acceptable to relabel or regroup the existing Copy and More apps controls inside a new handoff section if behavior is preserved.
- ChatGPT, Claude, and Gemini controls must not launch apps, open share sheets, copy automatically, query installed packages, or use deep links in this task.
- Use simple generic feedback for unimplemented AI targets, for example a `Toast` saying `AI target handoff coming soon`.
- Keep fallback actions prominent enough that the user can still complete the flow with Copy prompt or More apps.
- Do not persist selected text, generated prompts, or target selections.
- Do not log selected text or generated prompt content.
- Do not change `ACTION_PROCESS_TEXT` routing. It should remain registered only on `ProcessTextPopupActivity`.
- Do not change normal app launcher behavior. `MainActivity` remains the React Native full app entry.
- Do not add package visibility queries, Android permissions, or AI-app-specific constants until a later target-specific handoff task explicitly requires them.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity` shows an AI-focused handoff picker after a valid generated prompt exists.
- [ ] The picker includes visible options for `Send to ChatGPT`, `Send to Claude`, `Send to Gemini`, `Copy prompt`, and `More apps`.
- [ ] The picker is unavailable or safely guarded before a template has generated a prompt.
- [ ] Empty or whitespace-only generated prompt content does not enable usable handoff actions and shows simple guarded feedback where relevant.
- [ ] `Copy prompt` still copies the full generated prompt, not the bounded/truncated preview text.
- [ ] `More apps` still opens Android's user-mediated share chooser with the full generated prompt.
- [ ] ChatGPT, Claude, and Gemini controls provide UI-only feedback and do not launch apps, open share sheets, copy automatically, query packages, use deep links, or send data anywhere.
- [ ] Empty, missing, or whitespace-only selected text still shows the empty-selection state without usable template/copy/share/AI target actions.
- [ ] Long selected text and long generated prompts remain bounded in the popup UI while copy/share content remains complete.
- [ ] Existing template selection and Kotlin `{{selection}}` rendering behavior still works.
- [ ] Existing Back and outside-tap dismiss behavior still works.
- [ ] No target-specific handoff, package visibility query, AI app launch, copy-then-open fallback, prompt editing, storage, backend, telemetry, OpenAI API, model execution, direct ChatGPT automation, auto-submit, or iOS behavior is added.
- [ ] Selected text and generated prompts are not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service except through the existing explicit user-selected More apps share destination.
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
- [ ] Confirm no usable handoff picker exists before selecting a template, or controls are safely guarded.
- [ ] Tap `Summarize` and confirm a generated prompt preview appears.
- [ ] Confirm the picker shows `Send to ChatGPT`, `Send to Claude`, `Send to Gemini`, `Copy prompt`, and `More apps`.
- [ ] Tap `Send to ChatGPT` and confirm only local UI feedback appears; no app opens and nothing is copied automatically.
- [ ] Tap `Send to Claude` and confirm only local UI feedback appears; no app opens and nothing is copied automatically.
- [ ] Tap `Send to Gemini` and confirm only local UI feedback appears; no app opens and nothing is copied automatically.
- [ ] Tap `Copy prompt` and confirm the full generated prompt is copied.
- [ ] Tap `More apps` and confirm Android opens a chooser or target selection flow with the full generated prompt.
- [ ] Repeat with `Explain in simple terms` and confirm the picker still works with the newly generated prompt.
- [ ] Repeat with `Translate` and confirm the picker still works with the newly generated prompt.
- [ ] Select text with multiple lines and confirm copied/shared prompt preserves visible line breaks from the selected text.
- [ ] Select a very long text passage and confirm selected-text and generated-prompt previews remain bounded while the picker remains usable.
- [ ] If possible, launch with missing, empty, or whitespace-only process text and confirm the empty state appears without usable handoff actions.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm AI target rows do not auto-submit anything, use accessibility automation, open undocumented deep links, or send data over the network.
- [ ] Confirm no selected text or generated prompt is logged, sent to React Native, sent to a backend, telemetry service, OpenAI API, or other third party before explicit Copy or More apps action.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- UI-only AI target rows may look functional even though handoff is intentionally deferred; feedback must make this clear.
- Adding target-specific behavior too early would broaden scope and overlap with Task 019.
- More controls can make the dialog crowded if spacing or preview bounds regress.
- Copy/share behavior could regress while being moved into a handoff picker section.
- Android share chooser behavior varies by API level, OEM, and installed apps.
- Manual selected-text behavior can vary by Android API level, OEM, and source app.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

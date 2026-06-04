# Task 017: Add Native Popup Share / More Apps Action

## Goal

Add a guarded native More apps / share action to the process-text popup so the user can send the currently generated prompt through Android's standard share flow from Kotlin.

## Context

Tasks 010–016 created the native Kotlin `ProcessTextPopupActivity`, routed Android `ACTION_PROCESS_TEXT` to it, added dialog-style dismiss behavior, handled empty/long selected text, showed hardcoded templates, rendered prompts with Kotlin `{{selection}}` replacement, and added native copy for generated prompts.

This task completes the basic Milestone 5 fallback surface from `docs/IMPLEMENTATION_PLAN.md`. It depends on Task 016 because sharing must use the same full generated prompt state that copy uses after a template is selected. The old React Native copy/share task (`tasks/009-add-copy-and-share-prompt-handoff-actions.md`) remains app-shell work and must not be modified for this native selected-text flow.

## Scope

### In Scope

- Add a native `More apps` or `Share prompt` action to `ProcessTextPopupActivity`.
- Share the currently generated prompt after the user taps a template.
- Use Android's documented share intent flow for plain text.
- Keep the share action hidden, disabled, or safely guarded before a valid generated prompt exists.
- Guard against empty or whitespace-only generated prompt content.
- Show simple local feedback when sharing is unavailable or guarded.
- Handle `ActivityNotFoundException` or missing share targets safely.
- Preserve the existing native Copy prompt action and behavior.
- Preserve selected-text empty-state behavior.
- Preserve selected-text and generated-prompt bounded preview behavior.
- Keep `ACTION_PROCESS_TEXT` routed to `ProcessTextPopupActivity` only.
- Keep `MainActivity` as the normal React Native launcher.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate share behavior from the selected-text popup.

### Out of Scope

- AI target picker UI.
- ChatGPT, Claude, Gemini, or other target-specific handoff.
- Opening another app directly except through the user-selected Android share chooser.
- Copy-then-open-app fallback for AI apps.
- Prompt editing.
- Persisting templates, selected text, generated prompts, history, or settings.
- Shared storage or template loading from React Native/TypeScript.
- Template CRUD, favorites, search, grouping, enable/disable, or reordering.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text or generated prompt contents.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, direct ChatGPT automation, auto-submit behavior, iOS behavior, new dependencies, broad Android permissions, or package-visibility queries.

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
- Follow `docs/PRD.md`: selected text must stay local unless the user explicitly copies, shares, or hands it off to another app. This task only adds explicit user-initiated sharing through Android's system flow.
- Follow `docs/TECHNICAL_DESIGN.md`: the native popup should not depend on the React Native bridge for the selected-text workflow.
- Use documented Android intent APIs such as `Intent.ACTION_SEND`, `type = "text/plain"`, and `Intent.EXTRA_TEXT`.
- Prefer wrapping the send intent in `Intent.createChooser(...)` so the user explicitly chooses the destination app.
- A simple native `Button` labeled `More apps` or `Share prompt` below the generated prompt preview / copy action is sufficient.
- The share button may be hidden until a template is selected, or visible but disabled/guarded until `currentGeneratedPrompt` is non-blank.
- Share must use the full generated prompt, not the bounded/truncated preview text.
- If a generated prompt is unexpectedly blank, do not open the share sheet; show guarded feedback instead.
- Catch `ActivityNotFoundException` when starting the chooser and show generic local feedback such as `No apps available to share`.
- Do not copy automatically as part of the share action in this task. Copy fallback already exists as a separate explicit action.
- Do not add package queries, target-specific package names, undocumented deep links, or AI-app-specific behavior.
- Do not add Android permissions for sharing plain text.
- Do not persist selected text or generated prompts.
- Do not log selected text or generated prompt content.
- Do not change `ACTION_PROCESS_TEXT` routing. It should remain registered only on `ProcessTextPopupActivity`.
- Do not change normal app launcher behavior. `MainActivity` remains the React Native full app entry.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity` includes a native `More apps` or `Share prompt` action.
- [ ] The share action is unavailable or safely guarded before a template has generated a prompt.
- [ ] Tapping a template stores the full generated prompt for sharing.
- [ ] Share uses the full generated prompt, not the bounded/truncated preview text.
- [ ] Empty or whitespace-only generated prompt content is not shared and shows simple guarded feedback.
- [ ] Successful share opens Android's user-mediated share chooser or share target selection flow with `text/plain` content.
- [ ] If no share target is available or starting the chooser fails, the app shows simple local feedback and does not crash.
- [ ] Existing Copy prompt behavior from Task 016 still works.
- [ ] Empty, missing, or whitespace-only selected text still shows the empty-selection state without usable template/copy/share actions.
- [ ] Long selected text and long generated prompts remain bounded in the popup UI while shared content remains complete.
- [ ] Existing template selection and Kotlin `{{selection}}` rendering behavior still works.
- [ ] Existing Back and outside-tap dismiss behavior still works.
- [ ] No AI target picker, ChatGPT/Claude/Gemini handoff, copy-then-open-app fallback, prompt editing, storage, backend, telemetry, OpenAI API, model execution, direct ChatGPT automation, auto-submit, or iOS behavior is added.
- [ ] Selected text and generated prompts are not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service except through the explicit user-selected share destination.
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
- [ ] Confirm no usable share action exists before selecting a template, or tapping it is safely guarded.
- [ ] Tap `Summarize` and confirm a generated prompt preview appears.
- [ ] Tap `More apps` / `Share prompt` and confirm Android opens a chooser or target selection flow.
- [ ] Choose a local share destination, such as a notes app or messages draft, and confirm the shared text is the full generated prompt.
- [ ] Repeat with `Explain in simple terms` and confirm shared content changes to the newly generated prompt.
- [ ] Repeat with `Translate` and confirm shared content changes to the newly generated prompt.
- [ ] Select text with multiple lines and confirm shared prompt preserves visible line breaks from the selected text.
- [ ] Select a very long text passage and confirm the popup remains bounded, then share and confirm the outgoing content is complete rather than truncated to the preview.
- [ ] Tap `Copy prompt` and confirm Task 016 copy behavior still works.
- [ ] If possible, launch with missing, empty, or whitespace-only process text and confirm the empty state appears without usable copy/share actions.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm sharing does not auto-submit anything into an AI app.
- [ ] Confirm sharing does not persist data, add telemetry, or send anything anywhere except to the explicit destination chosen by the user.
- [ ] Confirm no selected text or generated prompt is logged, sent to React Native, sent to a backend, telemetry service, OpenAI API, or other third party before the user explicitly chooses a share destination.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Sharing the bounded preview instead of the full generated prompt would silently lose user content.
- Android chooser behavior and available share targets vary by API level, OEM, and installed apps.
- Some share targets may display or transform long plain-text content differently.
- Starting external share UI from a dialog-style Activity can fail if intent handling is not guarded.
- Adding AI target-specific behavior in this task would broaden scope and overlap with later tasks.
- Long prompts can make the dialog unusable if share controls are added without preserving preview bounds.
- Manual selected-text behavior can vary by Android API level, OEM, and source app.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

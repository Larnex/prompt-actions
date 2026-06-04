# Task 015: Add Kotlin Selection Template Rendering

## Goal

Add local Kotlin `{{selection}}` template rendering in the native process-text popup so tapping a hardcoded template generates and displays the final prompt.

## Context

Tasks 010–014 created the native Kotlin `ProcessTextPopupActivity`, routed Android `ACTION_PROCESS_TEXT` to it, added dialog-style dismiss behavior, handled empty and long selected text safely, and showed a small hardcoded template list.

This task depends on Task 014 because template choices already exist but currently only show selection feedback. The PRD and technical design require the native popup to generate prompts locally with exact `{{selection}}` interpolation before adding copy/share or AI handoff actions.

## Scope

### In Scope

- Extend the hardcoded Kotlin popup templates to include template bodies.
- Add a small Kotlin rendering function for exact `{{selection}}` replacement.
- Replace every occurrence of `{{selection}}` in the selected template body.
- Preserve selected-text whitespace and line breaks in the generated prompt.
- Treat missing, empty, and whitespace-only selected text as an empty-selection state with no usable template actions.
- On template tap, render the generated prompt locally and display a bounded generated-prompt preview in the popup.
- Keep the selected-text preview bounded and the dialog dismissible.
- Keep the implementation native-only and dependency-free.
- Add focused validation for rendering behavior where feasible.
- Validate Android build.
- If an emulator/device is available, manually validate prompt rendering from selected text.

### Out of Scope

- Copy action.
- Share action.
- AI target picker or ChatGPT/Claude/Gemini handoff.
- Prompt editing.
- Persisting templates, selected text, generated prompts, history, or settings.
- Shared storage or template loading from React Native/TypeScript.
- Template CRUD, favorites, search, grouping, enable/disable, or reordering.
- React Native UI changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text or generated prompt contents.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, direct ChatGPT automation, auto-submit behavior, iOS behavior, or new dependencies.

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
- Follow `docs/PRD.md`: selected text must stay local unless the user explicitly copies, shares, or hands it off to another app. This task does not add any handoff behavior.
- Follow `docs/TECHNICAL_DESIGN.md`: native popup rendering should not wait for React Native to load; hardcoded Kotlin templates are acceptable only for the native popup spike.
- Existing `ProcessTextPopupActivity` currently has three hardcoded title-only templates and shows local tap feedback. Keep that structure simple, but add a `body` field.
- Use PRD-aligned template bodies that include `{{selection}}`, for example:
  - Summarize: ask for a concise summary and key points.
  - Explain in simple terms: ask for simple language and an example.
  - Translate: ask to translate the selected text, leaving target language generic for now.
- Rendering contract:
  - Support exact `{{selection}}` replacement only.
  - Replace all occurrences, not just the first.
  - Preserve the selected text exactly in the generated prompt, including whitespace and line breaks.
  - Do not trim selected text for rendering; only use trimming/blank checks to decide empty state.
- Prefer a small pure Kotlin helper such as `renderTemplate(body: String, selectedText: String): String` inside `ProcessTextPopupActivity` unless a separate file is clearly simpler.
- Generated prompt preview must be bounded with max lines, truncation, scrolling, or another simple native constraint so long selected text cannot make the dialog unusable.
- Do not copy the prompt, open a share sheet, launch another app, persist data, log prompt contents, or send anything over the network.
- Do not change `ACTION_PROCESS_TEXT` routing. It should remain registered only on `ProcessTextPopupActivity`.
- Do not change normal app launcher behavior. `MainActivity` remains the React Native full app entry.

## Acceptance Criteria

- [ ] Hardcoded native popup templates include template body text with `{{selection}}`.
- [ ] `ProcessTextPopupActivity` has a Kotlin rendering path for exact `{{selection}}` replacement.
- [ ] Rendering replaces every occurrence of `{{selection}}` in a template body.
- [ ] Rendering preserves selected-text whitespace and line breaks in the generated prompt.
- [ ] Empty, missing, or whitespace-only selected text still shows the empty-selection state and no usable template-rendering actions.
- [ ] Tapping each template with non-empty selected text displays a generated prompt preview.
- [ ] Generated prompt preview is bounded so long selected text does not make the dialog unusable.
- [ ] Existing selected-text preview remains bounded and the popup remains dismissible with Back and existing outside-tap behavior.
- [ ] No copy/share action, AI handoff, prompt editing, storage, backend, telemetry, OpenAI API, model execution, direct ChatGPT automation, auto-submit, or iOS behavior is added.
- [ ] Selected text and generated prompts are not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service.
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
- [ ] Tap `Summarize` and confirm a generated prompt preview appears and includes the selected text.
- [ ] Tap `Explain in simple terms` and confirm a different generated prompt preview appears and includes the selected text.
- [ ] Tap `Translate` and confirm a different generated prompt preview appears and includes the selected text.
- [ ] Select text with multiple lines and confirm line breaks are preserved in the generated prompt preview where visible.
- [ ] Select a very long text passage and confirm both selected-text and generated-prompt previews remain bounded and the popup remains dismissible.
- [ ] If possible, launch with missing, empty, or whitespace-only process text and confirm the empty state appears without template-rendering actions.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm tapping templates does not copy text, open a share sheet, launch an AI app, or persist data.
- [ ] Confirm no selected text or generated prompt is logged, sent to React Native, sent to a backend, telemetry service, OpenAI API, or other third party.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- Generated prompt preview can make the dialog too tall if long text is not bounded.
- Trimming selected text during rendering would violate the preservation requirement.
- Implementing too much prompt-preview UI could overlap with later copy/share or handoff tasks.
- Hardcoded Kotlin template bodies may drift from TypeScript defaults; this is acceptable for the spike but should remain temporary.
- Android process-text behavior can vary by Android API level, OEM, and source app.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

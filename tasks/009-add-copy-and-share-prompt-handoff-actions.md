# Task 009: Add Copy and Share Prompt Handoff Actions

## Goal

Let the user copy or share the currently edited generated prompt from the prompt preview screen.

## Context

Task 008 added an editable in-memory prompt preview. Milestone 3 next requires stable handoff actions. This task should add copy and Android share actions for the edited prompt while keeping the handoff user-mediated and local-first. Open ChatGPT can remain a separate follow-up so this task stays small.

## Scope

### In Scope

- Add a copy action for the currently edited generated prompt.
- Add a share action for the currently edited generated prompt using the React Native share sheet.
- Ensure copy/share use the edited prompt text, not the original interpolation result.
- Disable or guard copy/share when there is no current visible generated prompt or the edited prompt is empty/whitespace-only.
- Show simple local feedback for successful copy/share or a safe failure message.
- Preserve existing selected-text preview, template picker, search, favorites, interpolation, and editable prompt behavior.
- Keep all prompt data local unless the user explicitly taps copy or share.
- Update docs only if needed to state copy/share handoff is implemented and Open ChatGPT/history/persistence are still not implemented.

### Out of Scope

- Open ChatGPT action.
- Direct ChatGPT automation, auto-submit, or undocumented ChatGPT deep links.
- Prompt history or saving generated prompts.
- Template CRUD, template persistence, favorite persistence, or storage libraries.
- Navigation library setup or full app navigation architecture.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, third-party selected-text submission, iOS behavior, or native Android changes.
- Major visual redesign beyond the smallest UI changes needed for two handoff buttons and feedback.

## Allowed Files

- `App.tsx`, inspect first
- `src/features/templates/`, inspect first only if needed
- `src/features/promptPreview/`, if creating a small local prompt preview helper/component is useful
- Existing tests or new pure helper tests, inspect first if helper logic is extracted
- `docs/TECHNICAL_DESIGN.md` only if a concise factual status note is needed after implementation
- `README.md` only if a concise user-facing known-limitation/status note is needed after implementation

## Forbidden Files

- `android/`
- `ios/`
- `app.json` or `app.config.ts`
- `package.json`
- Package-manager lockfiles
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Storage, history, backend, telemetry, analytics, OpenAI API, ChatGPT automation, native bridge, or secret/local environment files

## Implementation Notes

- Follow `AGENTS.md`: use TypeScript, avoid `any`, keep changes small, and preserve local-first privacy.
- Read `docs/PRD.md` and `docs/TECHNICAL_DESIGN.md` before editing.
- Use React Native primitives and documented APIs only; do not add dependencies.
- Prefer React Native `Share.share` for sharing.
- For clipboard support, inspect the current Expo/React Native setup first. If no clipboard API is available without adding a dependency, do not add a dependency silently; either use an already available Expo/RN API if present or document the blocker clearly.
- Copy/share must use `visibleGeneratedPrompt.editablePrompt` or equivalent current edited state.
- Do not share the original selected text separately; only copy/share the full edited generated prompt.
- If the generated prompt is stale for a previous selected text, do not allow handoff. Preserve the existing visible-prompt guard.
- Keep feedback local, simple, and non-telemetry-based, such as status text in the preview card.
- The only intentional data egress in this task is explicit user action through copy or share.
- This is not a native Android task; do not modify manifest/activity files and do not claim Android selected-text manual validation unless actually performed.

## Acceptance Criteria

- [ ] The prompt preview includes a copy action.
- [ ] The prompt preview includes a share action.
- [ ] Copy uses the current edited prompt text.
- [ ] Share uses the current edited prompt text.
- [ ] Copy/share are disabled or safely guarded when no current prompt is visible.
- [ ] Copy/share are disabled or safely guarded when the edited prompt is empty or whitespace-only.
- [ ] Successful copy shows simple local feedback.
- [ ] Successful share launch or completion/cancel result is handled without crashing.
- [ ] Copy/share do not use stale generated prompts after selected text changes.
- [ ] Existing editable preview, template search, favorites, grouping, and interpolation behavior still works.
- [ ] No Open ChatGPT action, direct ChatGPT automation, history, persistence, storage library, native Android, backend, telemetry, OpenAI API, or iOS behavior is added.
- [ ] Existing tests pass.
- [ ] `npm run test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.

## Commands To Run

Inspect `package.json` first. Expected commands:

- `npm run test`
- `npm run typecheck`
- `npm run lint`

Optionally run `npm run start` for local visual inspection if useful. Run `npm run android` only if validating copy/share behavior on an emulator/device, and do not claim manual Android testing unless it actually happened.

## Manual Test Checklist

- [ ] Start the app locally if tooling is available.
- [ ] Send selected text through the existing Android flow or use the available local/debug path.
- [ ] Select a template and confirm the editable prompt preview appears.
- [ ] Edit the generated prompt.
- [ ] Tap copy and confirm the edited prompt is copied to the clipboard.
- [ ] Paste into another local text field/app and confirm the pasted text matches the edited prompt.
- [ ] Tap share and confirm the Android share sheet opens with the edited prompt content.
- [ ] Cancel the share sheet and confirm the app does not crash.
- [ ] Complete a share target if available and confirm the app remains usable.
- [ ] Clear the edited prompt or make it whitespace-only and confirm copy/share are disabled or guarded.
- [ ] Change selected text, if possible, and confirm old prompt handoff actions are not available for stale content.
- [ ] Confirm template search and favorite toggles still work.
- [ ] Confirm no Open ChatGPT control or direct ChatGPT automation is added.
- [ ] Confirm selected text/generated prompt is not sent anywhere except through explicit copy/share user actions.
- [ ] For emulator/device testing, record whether it was actually performed; otherwise state it was not run.

## Risks

- Clipboard support may require an additional package if no suitable API is already available.
- Share sheet behavior and cancellation results vary by Android version and target app.
- Copy/share could accidentally use the original interpolation result instead of the edited prompt.
- Handoff actions could expose stale prompt state if the selected-text guard is bypassed.
- Adding Open ChatGPT in the same task would broaden scope and risk relying on unreliable deep links.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 008: Add Prompt Preview and Editing UI

## Goal

Add a simple local prompt preview area where the generated prompt can be reviewed and edited before any handoff actions are added.

## Context

Task 007 added template search and favorites UI on top of the grouped template picker. The implementation plan next moves into Milestone 3: prompt preview and handoff. This task should only add the preview/edit foundation so generated prompts are usable locally before copy/share/Open ChatGPT actions are implemented.

## Scope

### In Scope

- Replace or extend the current read-only generated prompt display with an editable prompt preview UI.
- Initialize the editable prompt text from the selected template interpolation result.
- Preserve selected-text preview and existing template picker/search/favorites behavior.
- Reset or refresh the editable prompt when the user selects a different template or when the selected text changes.
- Display the source template title near the preview.
- Keep handling for empty or whitespace-only selected text.
- Support long generated prompts with a usable scrollable/multiline editing experience.
- Add or update focused tests only for pure helper logic if helper logic is extracted.
- Update `docs/TECHNICAL_DESIGN.md` only if needed to state that prompt preview/edit is implemented locally in memory.

### Out of Scope

- Copy action.
- Share action.
- Open ChatGPT action.
- Prompt history or saving generated prompts.
- Template CRUD, template persistence, favorite persistence, or storage libraries.
- Navigation library setup or full app navigation architecture.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, auto-submit behavior, third-party selected-text submission, iOS behavior, or native Android changes.
- Major visual redesign beyond the smallest UI changes needed for editable preview.

## Allowed Files

- `App.tsx`, inspect first
- `src/features/templates/`, inspect first
- Existing template tests or new pure helper tests under `src/features/templates/`, inspect first
- `docs/TECHNICAL_DESIGN.md` only if a concise factual status note is needed after implementation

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
- Use React Native primitives only; do not add dependencies.
- A `TextInput` with `multiline` is the expected MVP control for editing the generated prompt.
- Keep the generated prompt in local React state only. Do not persist it and do not send it anywhere.
- When a new template is selected, populate the editable text from the existing `generatePromptFromTemplate` result.
- When selected text changes, avoid showing an editable prompt generated from stale selected text. Either clear it or keep the existing selected-text guard and require re-selection.
- Preserve line breaks from `{{selection}}` interpolation.
- Do not add copy/share/Open ChatGPT buttons in this task; those belong to the next handoff task.
- This is not a native Android task; do not modify manifest/activity files and do not claim Android selected-text manual validation unless actually performed.

## Acceptance Criteria

- [ ] Selecting a template shows a prompt preview section.
- [ ] The generated prompt is editable in a multiline input.
- [ ] The editable prompt is initialized from the selected template and current selected text.
- [ ] Selecting a different template updates the editable prompt to that template's generated output.
- [ ] A prompt generated for old selected text is not shown as current after selected text changes.
- [ ] The preview displays the selected template title or equivalent source context.
- [ ] Empty or whitespace-only selected text still shows a safe local empty state and does not crash.
- [ ] Long generated prompts remain viewable and editable without breaking the screen.
- [ ] Existing template search, favorites, grouping, and interpolation behavior still works.
- [ ] No copy, share, Open ChatGPT, history, persistence, storage library, native Android, backend, telemetry, OpenAI API, or iOS behavior is added.
- [ ] Existing tests pass.
- [ ] `npm run test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.

## Commands To Run

Inspect `package.json` first. Expected commands:

- `npm run test`
- `npm run typecheck`
- `npm run lint`

Optionally run `npm run start` for local visual inspection if useful. Do not run `npm run android` unless specifically validating on an emulator/device, and do not claim manual Android testing unless it actually happened.

## Manual Test Checklist

- [ ] Start the app locally if tooling is available.
- [ ] Send selected text through the existing Android flow or use the available local/debug path.
- [ ] Select a template and confirm the generated prompt appears in an editable multiline field.
- [ ] Edit the generated prompt and confirm typed changes remain visible.
- [ ] Select a different template and confirm the editable prompt updates to the new generated prompt.
- [ ] Change the selected text, if possible, and confirm stale generated output is cleared or no longer shown as current.
- [ ] Confirm line breaks from the selected text are preserved in the generated prompt.
- [ ] Confirm a long selected text produces a long prompt that remains editable and scrollable.
- [ ] Confirm template search and favorite toggles still work.
- [ ] Confirm no copy/share/Open ChatGPT controls are added yet.
- [ ] Confirm no selected text or generated prompt is persisted or sent to a backend, telemetry service, OpenAI API, or other third party.
- [ ] For emulator/device testing, record whether it was actually performed; otherwise state it was not run.

## Risks

- Editable prompt state could become stale when selected text or template changes.
- A multiline editor may be hard to use if nested scrolling is not handled carefully.
- Adding handoff buttons too early would broaden the task beyond the preview/edit foundation.
- Introducing navigation or persistence now would create unnecessary architecture churn.
- Empty-selection handling could regress if the preview assumes every interpolation result is valid prompt content.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

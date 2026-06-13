# Task 006: Add Simple Grouped Template Picker

## Goal

Show a simple local template picker grouped by PRD category and allow the user to generate a prompt from the current selected text by tapping a default template.

## Context

Tasks 004 and 005 added local default template data, pure `{{selection}}` interpolation, and focused unit tests. Milestone 2 next requires the user to choose a template from a simple grouped list before adding search, favorites UI, or prompt preview polish.

## Scope

### In Scope

- Display local default templates from `src/features/templates/` in grouped PRD categories.
- Integrate the grouped list into the existing React Native debug shell or a small feature component.
- Generate a prompt in memory when a template is tapped.
- Display the generated prompt locally in the same screen or a simple inline section.
- Show a clear empty state when there is no selected text or selected text is whitespace-only.
- Keep selected text and generated prompt local and in memory only.
- Keep UI simple, scrollable, and usable with long selected text and long generated prompts.
- Add narrowly scoped component/helper tests only if practical with existing tooling; otherwise rely on existing template unit tests plus typecheck/lint.

### Out of Scope

- Template search.
- Favorites UI or favorite filtering.
- Prompt preview/edit screen as a separate polished flow.
- Copy, share, Open ChatGPT, or handoff actions.
- Template CRUD: create, edit, duplicate, delete, or persistence.
- Local history, settings, storage, navigation libraries, state-management libraries, backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, third-party text submission, iOS behavior, or native Android changes.

## Allowed Files

- `App.tsx`, inspect first
- `src/features/templates/`, inspect first
- `src/features/processText/`, inspect first only if selected-text state needs a small type-safe read-only adjustment
- New UI component files under `src/features/templates/`, inspect first
- Existing test files or new pure helper tests under `src/features/templates/`, inspect first
- `README.md`, `docs/TECHNICAL_DESIGN.md`, or `docs/DEBUGGING.md` only if a concise factual note is needed after implementation

## Forbidden Files

- `android/`
- `ios/`
- `app.json` or `app.config.ts`
- Package-manager lockfiles unless an existing validation script unexpectedly requires a tooling fix
- `package.json` unless an existing validation script unexpectedly requires a tooling fix
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Storage, history, backend, telemetry, analytics, OpenAI API, ChatGPT automation, or native bridge files
- Secret, token, credential, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: use TypeScript, avoid `any`, keep changes small, and preserve local-first privacy.
- Read `docs/PRD.md` for template picker expectations and `docs/TECHNICAL_DESIGN.md` for current template engine status before editing.
- Use the existing `DEFAULT_PROMPT_TEMPLATES` and `generatePromptFromTemplate` helpers; do not duplicate interpolation logic in UI code.
- Keep business logic outside large inline screen blocks where practical. A small `TemplatePicker` or grouped helper under `src/features/templates/` is preferred.
- The simple picker should group templates by the existing PRD categories and should not implement search or favorites UI yet.
- If there is no selected text, tapping a template should not crash. Show an explicit local empty-selection message or disabled state.
- Generated prompts must remain in memory only. Do not add persistence or network behavior.
- Do not add dependencies. Use React Native primitives already available in the project.
- This is not a native Android task; do not modify manifest/activity files and do not claim Android selected-text manual validation unless actually performed.

## Acceptance Criteria

- [ ] The app displays default templates grouped by category.
- [ ] Categories shown are based on the local template data and include the PRD categories currently represented by defaults.
- [ ] Tapping a template with selected text generates a prompt using `{{selection}}` interpolation.
- [ ] Generated prompt is displayed locally in memory.
- [ ] Missing or whitespace-only selected text shows a clear empty state or message and does not crash.
- [ ] Long selected text and generated prompts remain scrollable or otherwise do not break layout.
- [ ] No search, favorites UI, template CRUD, storage, history, copy/share, ChatGPT handoff, native Android changes, backend, telemetry, OpenAI API, or iOS behavior is added.
- [ ] Existing interpolation unit tests still pass.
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
- [ ] Confirm the template list is grouped by category.
- [ ] Confirm tapping a template with selected text displays a generated prompt.
- [ ] Confirm generated prompt includes the selected text and preserves line breaks.
- [ ] Confirm missing or whitespace-only selected text shows a safe local empty state.
- [ ] Confirm long selected text or generated prompt does not break the layout.
- [ ] Confirm no copy/share/Open ChatGPT behavior is present in this task.
- [ ] Confirm no selected text or generated prompt is persisted or sent to a backend, telemetry service, OpenAI API, or other third party.
- [ ] For emulator/device testing, record whether it was actually performed; otherwise state it was not run.

## Risks

- The debug shell could grow into a polished preview flow before the simple picker is validated.
- Search, favorites, or template management could accidentally broaden scope.
- Generated prompt display could be confused with the later editable prompt preview screen.
- Long selected text or generated prompts may cause layout issues if not made scrollable.
- UI code could duplicate interpolation logic instead of using the tested helper.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

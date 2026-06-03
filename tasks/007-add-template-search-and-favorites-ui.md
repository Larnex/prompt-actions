# Task 007: Add Template Search and Favorites UI

## Goal

Add local in-memory template search and favorites UI to the existing grouped template picker.

## Context

Task 006 added a simple grouped template picker that uses local default templates and generates prompts inline in memory. Milestone 2 next calls for template search and favorites after the simple picker works. This task keeps the picker local-first and in-memory before moving on to prompt preview/edit.

## Scope

### In Scope

- Add a search input for filtering local default templates.
- Filter templates by title, category, and/or template body using a simple case-insensitive local search.
- Add an in-memory favorite toggle for templates.
- Display favorite status in the template picker.
- Add a simple favorites-only filter or favorites section, whichever fits the existing picker with the smallest diff.
- Preserve grouped category display for non-empty search/filter results.
- Show a clear empty state when no templates match the current search/filter.
- Keep favorites local and in-memory only for this task.
- Add or update focused pure helper tests for search/filter/grouping behavior if helper logic is extracted.
- Update docs only if needed to state that search/favorites are implemented in memory and not persisted.

### Out of Scope

- Persisting favorites.
- Template CRUD: create, edit, duplicate, delete, or persistence.
- Prompt preview/edit screen.
- Copy, share, Open ChatGPT, or handoff actions.
- Local history, settings, storage libraries, navigation libraries, state-management libraries, backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, third-party text submission, iOS behavior, or native Android changes.
- Changing default template content except for tiny fixes required by tests.

## Allowed Files

- `App.tsx`, inspect first
- `src/features/templates/`, inspect first
- Existing template tests or new pure helper tests under `src/features/templates/`, inspect first
- `README.md`, `docs/TECHNICAL_DESIGN.md`, or `docs/DEBUGGING.md` only if a concise factual note is needed after implementation

## Forbidden Files

- `android/`
- `ios/`
- `app.json` or `app.config.ts`
- `package.json`
- Package-manager lockfiles
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Storage, history, backend, telemetry, analytics, OpenAI API, ChatGPT automation, or native bridge files
- Secret, token, credential, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: use TypeScript, avoid `any`, keep changes small, and preserve local-first privacy.
- Read `docs/PRD.md` and `docs/TECHNICAL_DESIGN.md` before editing.
- Use React Native primitives only; do not add dependencies.
- Keep search and favorites state in memory only, likely in `App.tsx` or a small template-picker component state.
- Do not persist favorites yet. Persistence belongs to later template management/storage work after storage is documented.
- Search should be local and should not send selected text, templates, or generated prompts anywhere.
- Keep template generation behavior from Task 006 unchanged: tapping a visible template should still generate an inline in-memory prompt using the existing interpolation helper.
- Prefer extracting pure filtering/grouping helpers if it keeps UI code simple and testable.
- Do not implement a polished prompt preview/edit flow in this task.
- This is not a native Android task; do not modify manifest/activity files and do not claim Android selected-text manual validation unless actually performed.

## Acceptance Criteria

- [ ] The template picker includes a search input.
- [ ] Search filters local templates case-insensitively by at least template title.
- [ ] Template categories with no matching templates are hidden while filtering.
- [ ] The picker exposes favorite status for templates.
- [ ] The user can toggle favorite status in memory.
- [ ] The picker can show only favorites, or otherwise has a clearly visible favorites section.
- [ ] Empty search/filter results show a clear local empty state.
- [ ] Tapping a visible template still generates an inline prompt using `{{selection}}` interpolation.
- [ ] Favorites are not persisted and no storage is added.
- [ ] No template CRUD, prompt preview/edit screen, copy/share, ChatGPT handoff, native Android changes, backend, telemetry, OpenAI API, or iOS behavior is added.
- [ ] Existing interpolation tests still pass.
- [ ] Any added helper tests pass.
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
- [ ] Confirm the template search input is visible.
- [ ] Confirm searching by a template title filters the grouped list.
- [ ] Confirm categories with no matches disappear.
- [ ] Confirm an empty search result shows a clear empty state.
- [ ] Confirm favorite status is visible for templates.
- [ ] Confirm toggling a favorite updates the UI in memory.
- [ ] Confirm the favorites-only filter or favorites section works.
- [ ] Confirm tapping a visible template still generates a local inline prompt.
- [ ] Confirm favorites reset after app reload if no persistence was intentionally added.
- [ ] Confirm no copy/share/Open ChatGPT behavior is present in this task.
- [ ] Confirm no selected text, generated prompt, search query, or favorite state is persisted or sent to a backend, telemetry service, OpenAI API, or other third party.
- [ ] For emulator/device testing, record whether it was actually performed; otherwise state it was not run.

## Risks

- In-memory favorites may be mistaken for persistent favorites if the UI copy is unclear.
- Search and favorite filtering could make grouped categories confusing if empty groups are not hidden.
- UI state could broaden into a larger state-management task unnecessarily.
- Favorite toggles inside template buttons could accidentally trigger prompt generation if press handling is not separated carefully.
- Adding persistence early would require storage design work and is out of scope.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

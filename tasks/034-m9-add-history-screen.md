# Task 034: Add History Screen

## Goal

Add a React Native history surface that lets users view locally saved prompt history, copy previous prompts, delete one entry, and clear all history without adding backend, sync, telemetry, or automatic native-popup persistence.

## Context

This belongs to Milestone 9: Local History and Settings. Task 033 added the local SQLite `prompt_history` table and TypeScript storage helpers. The PRD calls for a full-app history screen with generated prompts, source template name, created date, copy action, and delete action. The current app is still a simple React Native debug/management shell rather than a routed multi-screen app, so this task should add a scoped history section/component in the existing full app shell instead of introducing navigation.

This task depends on:

- `tasks/033-m9-add-local-history-storage.md`
- `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`
- Existing local-first privacy constraints in `AGENTS.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md`

## Scope

### In Scope

- Add a React Native history UI section/component in the full app shell.
- Load history entries from existing `getPromptHistoryItems` storage helper.
- Show an empty state when no history exists.
- Render recent entries newest first with template title, created date, and generated prompt preview.
- Copy a previous generated prompt to the clipboard after explicit user action.
- Delete a single history entry after explicit user action.
- Clear all history entries after explicit user action, with a simple confirmation step.
- Add an explicit save-to-history action for the current React Native generated prompt preview only, so history can be populated without silently saving selected text.
- Keep all history data local in SQLite.
- Add focused pure TypeScript tests for any new history UI helper logic.
- Update `docs/TECHNICAL_DESIGN.md` with a concise status note that the React Native history surface exists.
- Add a focused Maestro flow if it can be implemented without native selected-text automation or hidden debug backdoors; otherwise document why this remains manual for now.

### Out of Scope

- Native Kotlin popup history writes.
- Automatically saving every generated prompt, copy action, share action, or AI handoff.
- History enabled/disabled settings UI.
- AI target settings UI.
- Reset default templates.
- Navigation/router setup or a broad app-shell redesign.
- Search/filtering history.
- Editing history entries.
- Persisting history from copy/share actions unless the user taps the explicit save action.
- Changing Android manifest/activity routing.
- Adding dependencies.
- Adding backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, model execution, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; wire history loading/status and explicit save action only.
- `src/features/history/`, inspect first; add a small history section/component and pure helper tests as needed.
- `src/features/storage/`, inspect first; import/export only if a missing export blocks the UI.
- `e2e/maestro/`, only if a focused history UI flow is feasible without scope creep.
- `e2e/maestro/README.md`, only if documenting history E2E limitations or a new focused flow.
- `docs/TECHNICAL_DESIGN.md`, update only for concise local-history UI status.
- `tasks/034-m9-add-history-screen.md`.

## Forbidden Files

- `android/` implementation files.
- `ios/`.
- `app.json` or `app.config.ts`.
- `package.json` and `package-lock.json`, except for inspection; do not add dependencies.
- `docs/PRD.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/adr/`, unless implementation findings contradict the SQLite ADR.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Use TypeScript and avoid `any`.
- Reuse the existing `PromptHistoryItem` model and storage helpers from `src/features/storage`.
- Keep business/UI formatting logic in `src/features/history` where practical instead of adding large logic blocks directly inside `App.tsx`.
- The explicit save action should create a complete `PromptHistoryItem` with:
  - a stable local generated ID
  - `templateId: null` for the current React Native preview unless the selected template ID is already available in state without broad refactoring
  - `templateTitle` from the generated prompt state
  - `selectedText` from the current handoff text
  - `generatedPrompt` from the editable prompt text
  - `handoffTarget: null`
  - `createdAt` from the current local clock
- Do not save if there is no current generated prompt or the editable prompt is blank.
- Do not auto-save on template selection, copy, share, or app load.
- After inserting, deleting, or clearing history, refresh the history list from storage.
- For clear all, use a two-step confirmation in UI so a single accidental tap does not erase history.
- Copy action should copy only `generatedPrompt`, not selected text separately.
- Keep history previews bounded so long selected text/prompts do not break layout.
- E2E note: the current React Native app cannot generate a prompt from a clean launcher state because selected-text entry routes to the native popup. Do not add hidden debug seed buttons only for E2E. If a focused E2E flow is not practical in this task, rely on typecheck/lint/unit tests plus manual checklist.

## Acceptance Criteria

- [ ] The full React Native app shows a local history section/component.
- [ ] Empty history shows a clear empty state.
- [ ] Existing history entries load from SQLite and render newest first.
- [ ] Each rendered entry shows template title, created date, and a bounded generated prompt preview.
- [ ] User can copy a previous generated prompt through an explicit copy action.
- [ ] User can delete one history entry through an explicit delete action.
- [ ] User can clear all history entries through an explicit two-step confirmation.
- [ ] User can explicitly save the current React Native generated prompt preview to local history.
- [ ] The app does not silently save selected text or generated prompts on app load, template selection, copy, share, or native popup use.
- [ ] Focused unit tests cover any new history formatting/preview helper logic.
- [ ] `docs/TECHNICAL_DESIGN.md` documents the React Native history UI status concisely.
- [ ] No native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, dependency, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If a feasible focused Maestro history flow is added and an emulator/device with Metro/dev-client is available, run it and record the device/emulator context.

## Manual Test Checklist

- Do not claim manual device/emulator validation unless actually performed.
- With a development build, generate a prompt in the React Native shell when selected text is available, tap the explicit save-to-history action, and verify the entry appears in history.
- Copy a saved history prompt and verify the status message reports success.
- Delete one saved history item and verify it disappears without deleting other entries.
- Use clear-all confirmation and verify all history entries disappear.
- Relaunch the app and verify saved history entries persist locally until deleted/cleared.
- Verify no history entry is created merely by selecting a template, copying, sharing, or launching the app.

## Risks

- Saving selected text to history without clear user intent would violate privacy expectations; keep the save action explicit.
- Clear-all can be destructive; require two taps.
- The current no-router app shell may make the history surface feel like a section rather than a separate screen; avoid introducing navigation solely for this task.
- E2E coverage may be limited because clean React Native launcher flows do not receive selected text after the native popup pivot.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

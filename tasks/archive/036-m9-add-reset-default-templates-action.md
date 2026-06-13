# Task 036: Add Reset Default Templates Action

## Goal

Add an explicit React Native settings action that restores the bundled default prompt templates into local SQLite without affecting user-created templates, history, native Android routing, or AI target settings.

## Context

This belongs to Milestone 9: Local History and Settings. Task 035 added a React Native settings section backed by local SQLite for history and AI target settings. The PRD settings surface includes a reset default templates action, and the technical design notes that default templates are seeded only once so deleting all template rows does not automatically reseed defaults.

This task depends on:

- `tasks/035-m9-add-settings-for-history-and-ai-targets.md`
- `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`
- Existing local-first privacy constraints in `AGENTS.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md`

Resetting defaults should be an explicit local user action from the full app settings surface. It should be safe for daily use and should not silently upload, sync, or delete user data.

## Scope

### In Scope

- Add a storage helper that restores each bundled default template row into `prompt_templates` using the current `DEFAULT_PROMPT_TEMPLATES` values.
- Ensure reset re-creates missing default template rows and returns edited default rows to their bundled title/category/body/favorite/enabled/sort/default values.
- Preserve user-created non-default templates that are not part of the bundled default IDs.
- Preserve local history rows.
- Preserve app settings and AI handoff target settings.
- Add an explicit reset control to the existing React Native settings section.
- Use a two-tap confirmation or equivalent explicit confirmation before running the reset.
- Refresh the template list after a successful reset so the full app UI reflects restored defaults.
- Show clear local success/error/cancel status.
- Add focused unit tests for the reset storage row/helper logic where feasible without Android runtime.
- Update `docs/TECHNICAL_DESIGN.md` with a concise status note that React Native can explicitly reset bundled default templates.
- Update `e2e/maestro/README.md` only if reset-template E2E limitations or a focused flow need documentation.

### Out of Scope

- Deleting user-created custom templates.
- Deleting history entries.
- Changing history enabled or AI target settings.
- Native Kotlin popup settings reads or reset actions.
- Automatically resetting defaults during app launch or storage initialization.
- Import/export templates.
- Template reorder UI.
- Full navigation/router setup or broad app-shell redesign.
- Android manifest/activity changes.
- Adding dependencies.
- Adding backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, model execution, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; wire reset handler/status and refresh templates only.
- `src/features/settings/`, inspect first; add the reset settings UI control and any small display helper/tests as needed.
- `src/features/storage/`, inspect first; add the reset default templates storage helper and pure row/helper tests as needed.
- `src/features/templates/`, only if a small pure helper is needed for default-template reset logic.
- `e2e/maestro/README.md`, only if documenting reset-template E2E limitations or a new focused flow.
- `docs/TECHNICAL_DESIGN.md`, update only for concise reset-default-templates status.
- `tasks/036-m9-add-reset-default-templates-action.md`.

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
- Reuse the existing SQLite singleton/queue in `src/features/storage/templateSqliteStorage.ts`.
- The reset helper should initialize template storage, then upsert the bundled `DEFAULT_PROMPT_TEMPLATES` rows.
- Use default template IDs as the stable identity for bundled defaults.
- Keep reset explicit. The existing one-time seed metadata should remain one-time initialization metadata; do not make storage initialization auto-reseed after deletion.
- A default template reset may overwrite local edits to bundled default templates. The UI copy should make that clear before confirmation.
- Do not persist selected text or generated prompts as part of reset.
- The native popup should benefit indirectly only because it already reads popup-enabled templates from SQLite. Do not modify native Kotlin in this task.
- E2E note: a focused reset flow is optional only if it fits existing Maestro setup without hidden backdoors; otherwise document the manual limitation honestly.

## Acceptance Criteria

- [ ] A local SQLite reset helper restores all bundled default templates into `prompt_templates`.
- [ ] Missing default template rows are recreated.
- [ ] Edited default template rows are restored to bundled values.
- [ ] User-created non-default templates remain present after reset.
- [ ] History rows remain present after reset.
- [ ] App settings and AI target rows remain unchanged after reset.
- [ ] The full React Native settings section shows an explicit reset default templates action.
- [ ] Reset requires explicit confirmation before changing template rows.
- [ ] After reset, the React Native template management/picker UI refreshes and shows restored defaults.
- [ ] Success, cancellation, and error states are communicated locally.
- [ ] Focused unit tests cover reset default template storage/helper behavior where feasible without Android runtime.
- [ ] `docs/TECHNICAL_DESIGN.md` documents the React Native reset-default-templates status concisely.
- [ ] No native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, dependency, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If a feasible focused Maestro reset flow is added and an emulator/device with Metro/dev-client is available, run it and record the device/emulator context.

## Manual Test Checklist

- Do not claim manual device/emulator validation unless actually performed.
- In a development build, open the React Native full app and verify the settings section shows a reset default templates action.
- Tap reset once and verify it asks for confirmation without changing templates.
- Confirm reset and verify a success status appears.
- Edit or delete a bundled default template, run reset, and verify the default template is restored.
- Create a custom template, run reset, and verify the custom template remains.
- Verify existing history entries remain visible after reset.
- Verify history enabled and AI target toggles retain their previous values after reset.
- If validating native popup manually, verify restored popup-enabled defaults can appear there through the existing SQLite read path.

## Risks

- Users may expect reset to delete custom templates; avoid destructive behavior and label that custom templates are kept.
- Users may be surprised that edits to bundled default templates are overwritten; require confirmation and clear copy.
- Accidentally touching history/settings during reset would violate task scope and local-first expectations.
- Resetting default `isEnabledInPopup` values can change what the native popup displays, but only after explicit user confirmation.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 031: Add Template Duplicate, Delete, Enable, and Favorite Actions

## Goal

Add persisted duplicate and delete actions to the React Native template management list while preserving the existing persisted favorite and popup-enabled controls.

## Context

This belongs to Milestone 8: Full Template Management. Task 029 added a dedicated React Native template management list and Task 030 added create/edit template support backed by shared SQLite. The management list already has persisted favorite and popup-enabled controls, but duplicate/delete actions are still missing.

This task depends on Tasks 029 and 030. It must preserve the native Kotlin selected-text popup flow, the shared SQLite template contract, the editor, existing prompt picker/search behavior, prompt preview/editing, copy/share behavior, and local-first privacy constraints.

## Scope

### In Scope

- Add a Duplicate action for each template in the React Native management list.
- Persist duplicated templates to shared SQLite using a new local ID, new timestamps, `isDefault: false`, and a safe new `sortOrder`.
- Pre-fill duplicated title/body/category/favorite/popup-enabled state from the source template, with the title clearly marked as a copy.
- Add a Delete action for each template in the React Native management list.
- Require an explicit in-app confirmation step before deleting a template.
- Persist deletion to shared SQLite and refresh the management list and picker after deletion.
- Keep the existing persisted favorite and popup-enabled actions working from the management list.
- Add focused tests for any new pure TypeScript helper logic.
- Update concise technical-design status if the implemented CRUD status changes the documented React Native full-app status.

### Out of Scope

- Reordering templates.
- Resetting default templates.
- Template import/export.
- Bulk delete or multi-select.
- Undo after deletion.
- Deleting prompt history or generated prompts.
- Changing the SQLite schema unless a blocking mismatch is discovered and documented.
- Writing templates from Kotlin.
- Changing native popup UI, Android manifest routing, copy/share, ChatGPT, Claude, Gemini, package visibility, or AI handoff behavior.
- Persisting selected text, generated prompts, history, settings, or AI targets.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; edit only to wire duplicate/delete state and refresh behavior.
- `src/features/templates/`, inspect first; update the management list and add small pure helper/types if needed.
- `src/features/storage/`, inspect first; add a small delete helper only if needed to avoid duplicating SQL in UI code.
- Tests colocated with new or changed pure TypeScript helpers.
- `docs/TECHNICAL_DESIGN.md`, inspect first; update only if the implemented duplicate/delete status changes the documented React Native full-app status.
- `e2e/maestro/`, inspect first; update or add a focused template-management flow if the existing template-editor flow can reasonably cover duplicate/delete behavior.

## Forbidden Files

- `android/` implementation files, unless only inspected to confirm native popup shared-template read behavior.
- `ios/`
- `app.json` or `app.config.ts`
- `package.json` and `package-lock.json`, except for inspection of existing scripts; do not add dependencies for this task.
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/` unless implementation findings contradict an existing ADR.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Inspect `package.json` before running validation commands.
- Use TypeScript and avoid `any`.
- Do not introduce new dependencies. Use existing React Native components and current app-shell patterns.
- Treat SQLite as the local source of truth:
  - database name: `prompt-actions.db`
  - table name: `prompt_templates`
  - booleans stored as integer `0`/`1`
  - popup-enabled flag: `is_enabled_in_popup`
  - display ordering should remain `sort_order ASC`, then `title COLLATE NOCASE ASC` unless an existing helper already provides this.
- Prefer pure helper functions for duplicate-template creation and delete-confirmation state transitions where practical.
- For duplicated templates, preserve source `category`, `body`, `isFavorite`, and `isEnabledInPopup`; set `isDefault: false`; generate new `id`, `createdAt`, `updatedAt`, and `sortOrder`.
- Choose a deterministic title convention such as `<source title> Copy` and avoid an empty title.
- Delete should remove only the template row from SQLite. It must not delete selected text, generated prompts, history, settings, or native fallback templates.
- Deleting a template currently selected in the React Native prompt preview should not crash the app. The existing generated prompt may remain visible because it is user-edited local UI state, but the deleted template should disappear from the picker/list after refresh.
- Default templates may be deleted in this MVP unless implementation finds existing docs or tests requiring otherwise. This is local-only and future reset-defaults work can restore defaults.
- Preserve privacy: templates stay local; selected text and generated prompts must not leave the device unless the user explicitly copies, shares, or hands them off.
- Keep the selected-text native popup fast path independent of React Native loading.

## Acceptance Criteria

- [ ] Each template row in the React Native management list has a clear Duplicate action.
- [ ] Duplicating a template creates a new SQLite row with a non-colliding local ID, `isDefault: false`, new timestamps, and a safe new `sortOrder`.
- [ ] Duplicated templates preserve source category, body, favorite state, and popup-enabled state.
- [ ] Duplicated templates appear in the management list and template picker after refresh.
- [ ] Each template row in the React Native management list has a clear Delete action.
- [ ] Delete requires explicit in-app confirmation before removing the template.
- [ ] Confirmed deletion removes the template from SQLite and from the refreshed management list and picker.
- [ ] Cancelling deletion leaves the template unchanged.
- [ ] Favorite toggles from the management list still persist to SQLite.
- [ ] Popup-enabled toggles from the management list still persist to SQLite and do not corrupt title/body/category/order fields.
- [ ] Existing create/edit template behavior still works.
- [ ] Existing prompt generation, editable prompt preview, copy, and share behavior still work from the React Native surface.
- [ ] No reorder, reset-defaults, native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If an Android build environment is available and runtime validation is needed: `cd android && ./gradlew :app:assembleDebug`
- If an emulator/device and installed development build are available: run a focused Maestro flow for template editor/management behavior, such as `npm run e2e:maestro:template-editor` if updated to cover duplicate/delete.
- If command names differ, inspect `package.json` and run the smallest equivalent checks.

## Manual Test Checklist

- Launch the React Native app in an Android development build.
- Confirm normal launcher behavior opens the React Native full app, not the native selected-text popup.
- Open the template management surface.
- Duplicate a default template and confirm a copied template appears with the expected title/body/category/favorite/popup-enabled state.
- Generate a prompt from the duplicated template in the React Native picker and confirm interpolation uses the copied body.
- Delete the duplicated template, cancel once, and confirm it remains.
- Delete the duplicated template, confirm deletion, and confirm it disappears from the management list and picker.
- Toggle favorite from the management list and confirm the state persists after reload/reopen if feasible.
- Toggle popup-enabled from the management list and confirm the state persists after reload/reopen if feasible.
- Confirm Copy prompt and Share prompt still use the edited generated prompt.
- From a supported selected-text source, select text and tap `Prompt Actions` if native popup sync is tested.
- Confirm selected-text entry still opens the native popup, not the React Native shell.
- If the duplicated template is popup enabled, confirm it appears in the native popup on the next popup open if native sync is tested.
- Confirm failure/fallback behavior: storage operation errors show local feedback and do not crash the app.
- Do not claim emulator/device validation unless it was actually performed and device/emulator details are recorded.

## Risks

- Delete is destructive within local storage; an explicit confirmation step reduces accidental deletion risk.
- Upsert-based duplication can accidentally preserve `id`, `isDefault`, timestamps, or sort order if helper logic is careless.
- The native popup may not reflect duplicate/delete changes until it is reopened because it reads templates on popup startup.
- Default-template deletion without reset-defaults may surprise users, but reset-defaults is a later scoped task.
- Privacy risk: template content stays local; selected text and generated prompts must not be stored or sent anywhere by these actions.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

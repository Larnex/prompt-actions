# Task 030: Add Template Editor

## Goal

Add a React Native template editor that lets users create a new local template and edit an existing local template, then persists changes to shared SQLite storage.

## Context

This belongs to Milestone 8: Full Template Management. Task 029 adds a dedicated template management list using shared SQLite templates. This task builds the next small CRUD step: create/edit only.

This task depends on Task 029 being complete. It must preserve the native Kotlin selected-text popup flow, the shared SQLite template contract, the template management list, persisted favorite and popup-enabled toggles, the selected-text prompt picker, prompt preview/editing, copy/share behavior, and local-first privacy constraints.

## Scope

### In Scope

- Add a simple React Native template editor UI for creating templates.
- Add a simple React Native template editor UI for editing existing templates.
- Editable fields:
  - title
  - category
  - template body
  - favorite state
  - enabled-in-popup state
- Validate required title and required template body before saving.
- Show a non-blocking warning when the template body does not include `{{selection}}`.
- Persist saved templates through the existing shared SQLite upsert path.
- Generate local IDs and timestamps for newly created templates without adding dependencies.
- Preserve existing fields when editing, including `id`, `isDefault`, `sortOrder`, and `createdAt` unless there is a clear reason to update them.
- Refresh the stored template list after save so the management list, picker, and native popup storage source stay in sync.
- Add focused tests for any new pure TypeScript helpers introduced by this task.

### Out of Scope

- Duplicating templates.
- Deleting templates.
- Reordering templates.
- Resetting default templates.
- Template import/export.
- Adding navigation libraries or a broad app-shell redesign.
- Changing the SQLite schema unless a blocking mismatch is discovered and documented.
- Writing templates from Kotlin.
- Changing native popup UI, Android manifest routing, copy/share, ChatGPT, Claude, Gemini, package visibility, or AI handoff behavior.
- Persisting selected text, generated prompts, history, settings, or AI targets.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; edit only to mount/open the editor and wire save state.
- `src/features/templates/`, inspect first; add a small `TemplateEditor` component and pure helper/types if needed.
- `src/features/storage/`, inspect first; add small helper functions only if needed to avoid duplicating storage code.
- Tests colocated with new or changed pure TypeScript helpers.
- `docs/TECHNICAL_DESIGN.md`, inspect first; update only if the implemented editor status changes the documented React Native full-app status.
- `docs/MANUAL_TEST_RESULTS.md`, inspect first; update only if native popup sync/manual Android validation is actually performed.

## Forbidden Files

- `android/` implementation files, unless only inspected to confirm the native popup shared-template read contract.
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
- Do not introduce new dependencies. Use simple React Native controls and current app-shell patterns.
- Treat SQLite as the local source of truth:
  - database name: `prompt-actions.db`
  - table name: `prompt_templates`
  - booleans stored as integer `0`/`1`
  - popup-enabled flag: `is_enabled_in_popup`
  - display ordering should remain `sort_order ASC`, then `title COLLATE NOCASE ASC` unless an existing helper already provides this.
- Prefer a presentational editor component, for example `src/features/templates/TemplateEditor.tsx`, with pure helpers for validation/default draft creation if needed.
- Use `TEMPLATE_CATEGORIES` for category choices rather than free-form invalid categories.
- For new templates, set `isDefault: false`, `createdAt` and `updatedAt` to the current ISO timestamp, and choose a stable local `id` format that does not require a package dependency.
- For new templates, choose a safe `sortOrder`, such as one greater than the current maximum stored `sortOrder`.
- For edits, preserve `id`, `createdAt`, `isDefault`, and `sortOrder`; update `title`, `category`, `body`, `isFavorite`, `isEnabledInPopup`, and `updatedAt`.
- The `{{selection}}` warning must not block saving. The PRD requires a warning, not hard validation.
- Required title/body validation should block saving and show local feedback.
- Saving must not write selected text or generated prompts to storage.
- After save, refresh templates from SQLite rather than relying only on optimistic local state.
- Keep the selected-text native popup fast path independent of React Native loading.

## Acceptance Criteria

- [ ] The React Native full app exposes a clear Create template action from the management surface.
- [ ] The React Native full app exposes a clear Edit action for each managed template.
- [ ] The editor can create a template with title, category, body, favorite state, and popup-enabled state.
- [ ] The editor can edit an existing template and persists changed title, category, body, favorite state, and popup-enabled state.
- [ ] New templates are stored in SQLite with `isDefault: false`, valid timestamps, and a non-colliding local ID.
- [ ] Editing a template preserves its `id`, `createdAt`, `isDefault`, and `sortOrder`.
- [ ] Saving with an empty/whitespace-only title is blocked with local feedback.
- [ ] Saving with an empty/whitespace-only body is blocked with local feedback.
- [ ] A body that does not include `{{selection}}` shows a warning but can still be saved.
- [ ] After saving, the management list and template picker refresh from SQLite and show the saved template data.
- [ ] A newly created popup-enabled template is available to the native popup on the next popup open if native sync is manually tested.
- [ ] Existing prompt generation, editable prompt preview, copy, and share behavior still work from the React Native surface.
- [ ] No duplicate, delete, reorder, native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If an Android build environment is available and runtime validation is needed: `cd android && ./gradlew :app:assembleDebug`
- If an emulator/device and installed development build are available for native popup sync validation after creating or editing a popup-enabled template: `npm run e2e:maestro`
- If command names differ, inspect `package.json` and run the smallest equivalent checks.

## Manual Test Checklist

- Launch the React Native app in an Android development build.
- Confirm normal launcher behavior opens the React Native full app, not the native selected-text popup.
- Open the template management surface and tap Create template.
- Try saving with an empty title and confirm save is blocked with local feedback.
- Try saving with an empty body and confirm save is blocked with local feedback.
- Enter a body without `{{selection}}` and confirm a warning appears but saving is still possible.
- Create a template with `{{selection}}`, favorite enabled, and popup enabled; confirm it appears in the management list after save.
- Edit that template's title/category/body/favorite/popup-enabled state; confirm changes persist after reload/reopen if feasible.
- Generate a prompt from the created or edited template in the React Native picker and confirm interpolation uses the latest body.
- Confirm Copy prompt and Share prompt still use the edited generated prompt.
- From a supported selected-text source, select text and tap `Prompt Actions`.
- Confirm selected-text entry still opens the native popup, not the React Native shell.
- If the edited template is popup enabled, confirm it appears in the native popup on the next popup open.
- Confirm cold start selected-text entry still opens the native popup and reads templates.
- Confirm already-running app behavior still opens/updates the native popup with selected text if tested.
- Confirm failure/fallback behavior: storage load/save errors show local feedback and do not crash the app.
- Do not claim emulator/device validation unless it was actually performed and device/emulator details are recorded.

## Risks

- A broad editor implementation can accidentally become a navigation redesign; keep it inline or otherwise simple.
- Upsert-based saves can accidentally overwrite fields that should be preserved during edits.
- Locally generated IDs can collide if generated carelessly.
- The native popup may not reflect changes until it is reopened because it reads templates on popup startup.
- Warning-only validation for missing `{{selection}}` may surprise users, but it matches the PRD requirement.
- Privacy risk: template content stays local; selected text and generated prompts must not be stored or sent anywhere by this editor.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

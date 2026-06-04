# Task 029: Add Template Management List

## Goal

Add a dedicated React Native template management list that shows all locally stored templates and separates management controls from the selected-text prompt generation picker.

## Context

This belongs to Milestone 8: Full Template Management. Task 028 connected the current React Native template picker to shared SQLite storage and persisted favorite / popup-enabled toggles. The next step is to make the full app start looking like a management surface before adding editor, duplicate, delete, or reorder behavior.

This task depends on Task 028 and must preserve the native Kotlin selected-text popup flow, shared SQLite storage contract, existing prompt picker/search behavior, prompt preview/copy/share behavior, and local-first privacy constraints.

## Scope

### In Scope

- Add a dedicated template management list UI in React Native using templates already loaded from shared SQLite.
- Show every stored template, including templates hidden from the native popup.
- Display useful template metadata: title, category, favorite state, popup-enabled state, default/user-created state if available, and a short body preview.
- Reuse the existing persisted favorite and popup-enabled toggle paths from Task 028.
- Keep management-list filtering simple, such as search and/or category grouping, using existing pure helpers where practical.
- Add clear empty, loading, and storage-error states if the list is rendered independently from the picker state.
- Keep the existing selected-text template picker available for prompt generation.
- Add focused tests only for new pure TypeScript helpers introduced by this task.

### Out of Scope

- Creating templates.
- Editing templates.
- Duplicating templates.
- Deleting templates.
- Reordering templates.
- Adding navigation libraries or a full multi-screen app architecture.
- Changing the SQLite schema unless a blocking mismatch is discovered and documented.
- Adding migrations beyond what is strictly required for the existing schema.
- Changing native popup UI, Android manifest routing, copy/share, ChatGPT, Claude, Gemini, or package visibility behavior.
- Persisting selected text, generated prompts, history, settings, or AI targets.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; edit only to mount the management list and reuse existing template state/update handlers.
- `src/features/templates/`, inspect first; add a small `TemplateManagementList` component and pure helpers/types if needed.
- `src/features/storage/`, inspect first; add small read/update helpers only if needed to avoid duplicating storage code.
- Tests colocated with new or changed pure TypeScript helpers.
- `docs/TECHNICAL_DESIGN.md`, inspect first; update only if the implemented management-list status changes the documented React Native full-app status.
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
- Do not introduce new dependencies. Keep the UI simple and compatible with the current no-navigation app shell.
- Treat SQLite as the local source of truth:
  - database name: `prompt-actions.db`
  - table name: `prompt_templates`
  - popup-enabled flag: `is_enabled_in_popup`
  - booleans stored as integer `0`/`1` in SQLite
  - display ordering should remain `sort_order ASC`, then `title COLLATE NOCASE ASC` unless an existing helper already provides this.
- Prefer a new presentational component, for example `src/features/templates/TemplateManagementList.tsx`, rather than adding all management markup directly inside `App.tsx`.
- Reuse existing `PromptTemplate` types and state update helpers such as `updateTemplateFavoriteState` and `updateTemplatePopupEnabledState`.
- The management list should not require selected text. It is part of the normal full-app management surface.
- The existing `TemplatePicker` should remain focused on selecting a template to generate a prompt from selected text.
- If showing disabled future actions such as Create/Edit/Duplicate/Delete would confuse users or tests, omit them. Functional CRUD belongs to later tasks.
- Preserve privacy: templates stay local, and selected text/generated prompts must not leave the device unless the user explicitly copies, shares, or hands them off.
- Do not load React Native for the native selected-text popup fast path; this task only changes the full app UI.

## Acceptance Criteria

- [ ] The React Native full app shows a distinct template management list section.
- [ ] The management list renders templates loaded from shared SQLite, not directly from `DEFAULT_PROMPT_TEMPLATES`.
- [ ] The management list displays all stored templates, including templates hidden from the native popup.
- [ ] Each list item shows title, category, popup-enabled state, favorite state, and a short body preview.
- [ ] Favorite toggles from the management list persist to SQLite and survive refresh/reload.
- [ ] Popup-enabled toggles from the management list persist to SQLite and do not corrupt title/body/category/order fields.
- [ ] The selected-text template picker remains available and still generates prompts from stored templates.
- [ ] Existing prompt preview, editable prompt, copy, and share behavior still work from the React Native surface.
- [ ] Loading, empty, and storage-error states do not crash the app.
- [ ] No create, edit, duplicate, delete, reorder, native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If an Android build environment is available and runtime validation is needed: `cd android && ./gradlew :app:assembleDebug`
- If an emulator/device and installed development build are available for native popup sync validation after changing popup-enabled state: `npm run e2e:maestro`
- If command names differ, inspect `package.json` and run the smallest equivalent checks.

## Manual Test Checklist

- Launch the React Native app in an Android development build.
- Confirm normal launcher behavior opens the React Native full app, not the native selected-text popup.
- Confirm the new template management list appears without selected text.
- Confirm all stored templates are shown, including any template hidden from the popup.
- Confirm each row shows template title, category, body preview, favorite state, and popup-enabled state.
- Toggle favorite from the management list, reload/reopen if feasible, and confirm the state persists.
- Toggle popup-enabled from the management list, reload/reopen if feasible, and confirm the state persists.
- Select text from a supported source app and tap `Prompt Actions`.
- Confirm selected-text entry still opens the native popup, not the React Native shell.
- Confirm a template disabled from the management list is hidden from the native popup on the next popup open if this is tested.
- Return to the React Native app and confirm the selected-text template picker still generates an editable prompt.
- Confirm Copy prompt and Share prompt still use the edited generated prompt.
- Do not claim emulator/device validation unless it was actually performed and device/emulator details are recorded.

## Risks

- The management list can duplicate too much picker UI and make future CRUD refactors harder.
- Favorite and popup-enabled toggles can diverge if the list uses local-only state instead of the shared storage update path.
- A broad UI refactor could accidentally break the existing selected-text prompt generation/debug shell.
- Native popup changes may not reflect until the popup is reopened because it reads templates on startup.
- Privacy risk: template content, selected text, and generated prompts must remain local unless the user explicitly copies, shares, or hands off content.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

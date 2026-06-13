# Task 074: RN Redesign Template Editor Detail Flow

## Goal

Redesign the template create/edit surface into a focused editor/detail flow where full template body, duplicate, delete, and confirmation actions live away from compact template rows.

## Context

This task belongs to Milestone RN-3 from `docs/IMPLEMENTATION_PLAN.md`: Redesigned Template editor/detail flow. It follows `tasks/073-rn-redesign-templates-screen-compact-rows.md`, which made the Templates tab a searchable compact row control panel.

Preserve:

- Android-first scope.
- Native Kotlin popup as the `ACTION_PROCESS_TEXT` selected-text runtime surface.
- React Native as the local management surface for templates, history, favorites, settings, and explicitly local draft/preview utility.
- Existing SQLite-backed template persistence and native-popup sync contract.
- Existing template management behavior: create, edit, duplicate, delete, favorite, and popup visibility toggle.
- Local-first privacy: selected text/generated prompts remain local unless the user explicitly copies, shares, saves, or hands off.

## Scope

### In Scope

- Update the template editor/create UI so create and edit use one coherent detail surface.
- Keep editor fields for:
  - title
  - category
  - shown-in-popup toggle
  - favorite toggle
  - prompt/template body
- Keep title/body validation intact.
- Keep the missing `{{selection}}` warning intact, using user-facing language.
- Keep Save behavior persisting template changes through the existing SQLite-backed storage path.
- Keep Duplicate available from the edit/detail flow.
- Keep Delete available from the edit/detail flow with an explicit confirmation.
- Make the detail flow visually consistent with the redesigned app shell and compact Templates screen by reusing/aligning shared `StyleSheet` UI primitives where practical.
- Ensure after save, delete, duplicate, or cancel, the app returns to a predictable Templates state.
- Update focused Maestro create/edit/duplicate/delete coverage for the redesigned editor/detail flow.
- Preserve stable test IDs where feasible, especially existing editor and duplicate/delete selectors.

### Out of Scope

- Changing compact row behavior beyond what is needed to open the redesigned editor/detail flow.
- Redesigning Favorites, History, or Settings.
- Removing or relocating the local draft/preview utility from normal UI.
- Reordering/drag-and-drop.
- Native Android/Kotlin, manifest, Gradle, config plugin, or app config changes.
- Storage schema or migration changes.
- Native popup UI changes.
- NativeWind, Tailwind, Reanimated, icon-library, FlashList, bottom-sheet, backend, telemetry, analytics, model/API execution, direct AI automation, auto-submit, cloud sync, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `tasks/074-rn-redesign-template-editor-detail-flow.md`.
- `App.tsx`.
- `src/features/templates/TemplateEditor.tsx`.
- `src/features/templates/templateEditorState.ts` and related tests, only if validation/warning copy needs a small pure helper update.
- `src/features/templates/templateDuplicateActions.ts` and related tests, only if duplicate-return behavior needs a small pure helper update.
- `src/features/templates/TemplateManagementList.tsx`, only for row-to-editor opening or selector preservation directly required by this task.
- `src/shared/ui/**`.
- `e2e/maestro/template-editor-create-edit.yaml`.
- `e2e/maestro/template-editor-duplicate-delete.yaml`.
- `e2e/maestro/template-editor-popup-sync.yaml`, only if editor selectors/copy changed.
- `e2e/maestro/templates-compact-rows.yaml`, only if editor action assertions need updating.
- `e2e/maestro/_shared/create-edited-popup-template.yaml`, only if editor selectors/copy changed.
- `e2e/maestro/README.md`, only if needed to document updated editor flows.

Inspect only unless needed for selector/copy preservation:

- `src/features/storage/**`.
- `src/features/history/**`.
- `src/features/settings/**`.
- `e2e/maestro/_shared/**`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/RN_REDESIGN_AUDIT_AND_NAVIGATION_DECISION.md`.
- Related ADRs.

## Forbidden Files

- `android/**`.
- `plugins/**`.
- `app.json`.
- Native Android manifest/Kotlin/Gradle files.
- Storage schema/migration changes.
- `package.json` and `package-lock.json` unless the current code cannot satisfy this task without a dependency, in which case stop and report before changing dependencies.
- `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, README, demo notes, release-readiness docs unless a concrete doc-sync need appears.
- Secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Follow `AGENTS.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md` privacy/scope constraints.
- Use TypeScript and `StyleSheet`; do not introduce NativeWind/Tailwind or new UI dependencies.
- Keep storage state in the existing owner; do not introduce a global store.
- Do not route Android `ACTION_PROCESS_TEXT` through React Navigation.
- Preserve existing template persistence fields used by native popup sync, especially favorite state, popup visibility, and sort order storage.
- It is acceptable for the editor/detail flow to remain inline in the Templates tab for this slice if it behaves as a focused detail surface and returns predictably to the compact list.
- Duplicate/delete should not be repeated on every template row.
- Do not remove create/edit/duplicate/delete behavior to simplify the UI.
- Use stable `testID` values for Save, Cancel, Duplicate, Delete, delete confirmation, favorite toggle, popup toggle, title input, category input, and body input.

## Acceptance Criteria

- [ ] Create and edit use one coherent editor/detail surface.
- [ ] The editor/detail surface has title, category, shown-in-popup toggle, favorite toggle, and prompt body controls.
- [ ] Title and body validation remain intact.
- [ ] Missing `{{selection}}` warning remains intact and user-facing.
- [ ] Save persists template changes to SQLite through the existing storage path.
- [ ] Duplicate is available from the edit/detail flow and creates a copy without leaving the app in an ambiguous state.
- [ ] Delete is available from the edit/detail flow and requires confirmation.
- [ ] Destructive actions are not repeated on every template row.
- [ ] After save/delete/duplicate/cancel, the app returns to a predictable Templates state.
- [ ] Existing create/edit/favorite/popup-enabled persistence remains functional.
- [ ] Existing unit tests for editor state and duplicate actions continue to pass.
- [ ] Maestro create/edit/duplicate/delete flows are updated for the redesigned editor/detail flow.
- [ ] No native Android, storage schema, backend, telemetry, model/API, auto-submit, cloud sync, or iOS behavior is added.

## Commands To Run

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `git diff --check`
- If an emulator/device and installed dev build are available: `npm run e2e -- e2e/maestro/template-editor-create-edit.yaml`
- If an emulator/device and installed dev build are available: `npm run e2e -- e2e/maestro/template-editor-duplicate-delete.yaml`
- Always before staging: `npm run validate:report -- --all`

## Manual Test Checklist

- App icon launch opens the React Native management UI on the Templates tab.
- Tapping a compact template row opens the editor/detail surface.
- Creating a template validates required title/body, shows missing-selection warning when relevant, and saves locally.
- Editing title/body/category/favorite/popup visibility saves and persists after returning to the list.
- Duplicate creates a clearly named copy from the detail flow.
- Delete asks for confirmation and removes only the selected local template.
- Cancel returns to the Templates list without saving unsaved changes.
- Android selected-text entry is not manually required for this RN-only task unless native routing is unexpectedly changed.
- Manual claims require actual emulator/device execution; otherwise report not performed.

## Visual QA Expectations

- Because this task changes visible RN UI, capture UI snapshots if an Android emulator/device is available:
  - `npm run ui:snapshot:before -- 074-rn-redesign-template-editor-detail-flow`
  - `npm run ui:snapshot:after -- 074-rn-redesign-template-editor-detail-flow`
  - `npm run ui:compare -- --task 074-rn-redesign-template-editor-detail-flow`
- If no emulator/device is available, document that visual QA artifacts were skipped.

## Risks

- Moving actions can accidentally hide duplicate/delete from existing flows.
- Inline editor state can become stale if a duplicate/delete changes the selected template while the editor is open.
- E2E selectors may drift if visible copy and layout change without stable `testID`s.
- Save/delete/duplicate must continue to write the same SQLite fields that the native Kotlin popup reads.
- Visual polish should not weaken local-first privacy language or imply prompts are sent to a model/API.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. UI snapshot validation status
6. Validation report paths
7. Acceptance criteria status
8. Staging/commit status
9. Known gaps
10. Next recommended task

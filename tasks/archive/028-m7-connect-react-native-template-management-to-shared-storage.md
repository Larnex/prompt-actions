# Task 028: Connect React Native Template Management to Shared Storage

## Goal

Make the existing React Native template management/picker surface read from and write template state to the shared SQLite template storage used by the native popup.

## Context

This belongs to Milestone 7: Shared Template Access. Tasks 023-024 chose and implemented the React Native SQLite storage foundation, Task 026 connected the native popup to shared templates, and Task 027 validated native popup/template sync. The remaining gap is that the React Native UI still uses `DEFAULT_PROMPT_TEMPLATES` and in-memory favorites, so full-app template state can diverge from the shared local source read by Kotlin.

This task should preserve the current Android selected-text native popup flow, the existing TypeScript template engine, search/grouping behavior, editable prompt preview, copy/share actions, and local-first privacy constraints.

## Scope

### In Scope

- Initialize shared template storage from the React Native app surface before rendering stored templates.
- Load templates for the React Native template picker from SQLite instead of directly from `DEFAULT_PROMPT_TEMPLATES`.
- Preserve existing search and category grouping behavior using stored templates.
- Persist favorite toggles by updating `isFavorite` through the existing shared storage upsert path.
- Add a simple persisted `enabled in popup` toggle or equivalent control so React Native can update `isEnabledInPopup` for templates.
- Reflect stored `isFavorite` and `isEnabledInPopup` state in the UI after reload/re-render.
- Add minimal loading and error states for template storage initialization/read failures.
- Keep the existing storage smoke useful, or replace it with an equivalent debug/status check if the app now initializes storage automatically.
- Add focused tests for any new pure TypeScript helpers used for template state updates.

### Out of Scope

- Creating, editing, duplicating, deleting, or reordering templates.
- Building a dedicated full template CRUD screen or navigation structure.
- Changing the SQLite schema unless a blocking mismatch is found and documented.
- Adding migrations beyond what is strictly required for the existing schema.
- Writing templates from Kotlin.
- Changing native popup UI, Android manifest routing, copy/share/handoff behavior, or AI target behavior.
- Persisting selected text, generated prompts, history, settings, or AI targets.
- Adding backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first.
- `src/features/templates/TemplatePicker.tsx`, inspect first.
- `src/features/templates/`, inspect first; edit only small pure helpers/types needed by this task.
- `src/features/storage/`, inspect first; add small read/update helpers only if needed for clean UI integration.
- Tests colocated with new or changed pure TypeScript helpers.
- `docs/TECHNICAL_DESIGN.md`, inspect first; edit only if the implemented React Native/shared-storage contract needs a concise status update.
- `docs/MANUAL_TEST_RESULTS.md`, inspect first; update only if manual native popup sync validation is actually performed during implementation.

## Forbidden Files

- `android/` implementation files, unless only inspected to understand the native popup shared-template read contract.
- `ios/`
- `app.json` or `app.config.ts`
- `package.json` and `package-lock.json`, unless an existing command/script inspection reveals no dependency change is needed; do not add dependencies for this task.
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/` unless the SQLite storage decision is contradicted by implementation findings.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Inspect `package.json` before running validation commands.
- Use TypeScript and avoid `any`.
- Do not introduce new dependencies; the shared storage foundation already uses `expo-sqlite`.
- Treat the existing SQLite contract as the source of truth:
  - database name: `prompt-actions.db`
  - table name: `prompt_templates`
  - booleans are integer `0`/`1`
  - popup-enabled flag is `is_enabled_in_popup`
  - ordering is `sort_order ASC`, then `title COLLATE NOCASE ASC`
- Prefer using or extending existing storage functions in `src/features/storage/` rather than duplicating SQL in UI components.
- Keep UI simple. This is a bridge from the current prototype UI to shared storage, not a full CRUD redesign.
- The existing favorite filter should use stored `isFavorite` values, not a separate in-memory set.
- The popup-enabled control should update shared storage so the native popup can observe the change on its next open/read.
- If storage initialization fails, show a local error state and avoid crashing. Do not silently fall back to hardcoded React Native templates in a way that can write divergent state.
- Preserve privacy: selected text and generated prompts must remain local unless the user explicitly copies, shares, or hands them off.
- Do not load or depend on the React Native UI for the selected-text native popup fast path.

## Acceptance Criteria

- [ ] React Native initializes shared template storage before displaying templates from the picker/management surface.
- [ ] The template picker renders templates loaded from SQLite, not directly from `DEFAULT_PROMPT_TEMPLATES`.
- [ ] Existing search and category grouping work with stored templates.
- [ ] Favorite state is read from SQLite and persists after toggling/re-rendering.
- [ ] The favorites-only filter uses persisted favorite state.
- [ ] React Native exposes a simple control for `isEnabledInPopup` and persists changes to SQLite.
- [ ] Disabled-in-popup templates remain visible in React Native management UI but are clearly marked as disabled for popup.
- [ ] Updating popup-enabled state does not remove or corrupt template title/body/category/order fields.
- [ ] Storage loading and failure states are handled without crashing the app.
- [ ] Existing prompt generation, editable preview, copy, and share behavior still work from the React Native surface.
- [ ] No native popup routing, Android manifest behavior, backend, cloud sync, telemetry, model execution, auto-submit, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If an Android build environment is available and storage/UI changes need runtime validation: `cd android && ./gradlew :app:assembleDebug`
- If an emulator/device and installed development build are available for native popup sync validation: `npm run e2e:maestro`
- If command names differ, inspect `package.json` and use the smallest equivalent checks.

## Manual Test Checklist

- Launch the React Native app in an Android development build.
- Confirm normal launcher behavior opens the React Native app, not the native selected-text popup.
- Confirm templates display after SQLite initialization.
- Toggle a template favorite, reload/reopen the app if feasible, and confirm favorite state persists.
- Use the favorites-only filter and confirm it reflects persisted favorite state.
- Toggle a template disabled for popup and confirm the React Native list still shows it as disabled.
- Generate a prompt from a stored template in React Native and confirm editable preview, copy, and share still work.
- From a supported selected-text source, select text and tap `Prompt Actions`.
- Confirm selected-text entry opens the native popup, not the React Native shell.
- Confirm the native popup no longer shows templates disabled for popup after the React Native toggle.
- Confirm cold start selected-text entry still opens the native popup and reads the latest enabled templates if the app was not already running.
- Confirm already-running app behavior still opens/updates the native popup with the selected text if tested.
- Confirm fallback behavior: if storage cannot be initialized/read, React Native shows a safe local error and the native popup still uses its existing fallback behavior.
- Do not claim emulator/device validation unless it was actually performed and device/emulator details are recorded.

## Risks

- React Native UI can diverge from native popup behavior if it keeps using in-memory/default template state.
- Updating a template via upsert could accidentally overwrite fields such as body, category, sort order, or timestamps.
- Storage initialization failures could leave the UI empty without a clear recovery path.
- The native popup may not reflect changes until it is reopened because it reads storage on popup startup.
- Source apps expose `ACTION_PROCESS_TEXT` inconsistently, so manual selected-text validation may be app-dependent.
- Privacy risk: template, selected text, and generated prompt data must stay local unless the user explicitly copies, shares, or hands off content.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

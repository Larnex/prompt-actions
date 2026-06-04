# Task 033: Add Local History Storage

## Goal

Add a local SQLite storage foundation for prompt history so future React Native history UI can save, list, copy, delete, and clear generated prompts without adding backend or cloud sync.

## Context

This belongs to Milestone 9: Local History and Settings. The shared SQLite storage decision is already documented in `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`, and template storage already uses `expo-sqlite` with the local database `prompt-actions.db`. This task should add the history table and typed storage helpers only; it should not build the history screen or silently persist selected text from the current UI.

## Scope

### In Scope

- Add a prompt-history SQLite table in the existing `prompt-actions.db` database.
- Add TypeScript history storage types and row mapping helpers.
- Add storage helpers to initialize, insert, list, delete one, and clear all prompt history entries.
- Keep history entries ordered newest first for reads.
- Preserve local-first privacy: history writes happen only when a caller explicitly invokes the new helper.
- Add focused unit tests for pure TypeScript row mapping helpers.
- Update `docs/TECHNICAL_DESIGN.md` with concise status/schema notes for local history storage.

### Out of Scope

- Building a history screen or navigation.
- Wiring current prompt generation/copy/share actions to automatically save history.
- Adding a history enabled/disabled settings UI.
- Adding AI target settings UI.
- Adding reset default templates.
- Changing native Android popup behavior or Kotlin code.
- Changing Android manifest/activity routing.
- Adding migrations beyond creating the history table if it does not exist.
- Adding dependencies.
- Adding backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `src/features/storage/`, inspect first; add history storage files and exports.
- Tests colocated with new pure TypeScript history mapping helpers.
- `docs/TECHNICAL_DESIGN.md`, inspect first; update only for concise local-history storage status.
- `tasks/033-m9-add-local-history-storage.md`.

## Forbidden Files

- `android/` implementation files.
- `ios/`.
- `app.json` or `app.config.ts`.
- `package.json` and `package-lock.json`, except for inspection; do not add dependencies.
- `App.tsx`, unless a blocking storage initialization issue requires a tiny import/export correction.
- `docs/PRD.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/adr/`, unless implementation findings contradict the SQLite ADR.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Inspect `package.json` before running validation commands.
- Use TypeScript and avoid `any`.
- Do not introduce new dependencies; use existing `expo-sqlite`.
- Reuse the existing database opener/queue pattern from template storage where practical.
- Table name should be stable and native-readable: `prompt_history`.
- Suggested logical type:
  - `id: string`
  - `templateId: string | null`
  - `templateTitle: string`
  - `selectedText: string`
  - `generatedPrompt: string`
  - `handoffTarget: string | null`
  - `createdAt: string`
- Suggested SQLite columns:
  - `id TEXT PRIMARY KEY NOT NULL`
  - `template_id TEXT NULL`
  - `template_title TEXT NOT NULL`
  - `selected_text TEXT NOT NULL`
  - `generated_prompt TEXT NOT NULL`
  - `handoff_target TEXT NULL`
  - `created_at TEXT NOT NULL`
- Reads should order by `created_at DESC, id DESC`.
- Insert should accept a complete entry from the caller; do not generate timestamps inside storage unless a helper explicitly receives a clock value.
- Delete-one should delete by ID only.
- Clear-all should remove only history rows and must not affect templates, settings, or native fallback templates.
- Preserve privacy: selected text and generated prompts stay local in SQLite and are not sent anywhere by this task.

## Acceptance Criteria

- [ ] A `prompt_history` SQLite table is created in `prompt-actions.db` when history storage is initialized.
- [ ] TypeScript exports a `PromptHistoryItem` model and `PromptHistoryRow` mapping contract.
- [ ] Row mapping preserves `templateId` and `handoffTarget` as nullable values.
- [ ] Storage exports helpers to initialize history storage, insert an entry, list entries newest first, delete one entry by ID, and clear all history entries.
- [ ] History storage helpers do not modify prompt templates or template metadata.
- [ ] Current app UI does not silently start saving selected text or generated prompts during this task.
- [ ] Focused unit tests cover history row mapping, including null values.
- [ ] `docs/TECHNICAL_DESIGN.md` documents the local history storage table/status concisely.
- [ ] No native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, dependency, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`

## Manual Test Checklist

- Do not claim manual device/emulator validation unless actually performed.
- No manual Android selected-text validation is required for this storage-only task.
- If runtime storage validation is performed in a development build, record the device/emulator ID and exact action taken.

## Risks

- Automatically wiring history writes before a settings/history UI exists could surprise users by persisting selected text. Keep this task storage-only.
- A clear-all helper must not clear template rows.
- Future native popup history writes will need a Kotlin-side contract if history should be saved from the selected-text popup.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

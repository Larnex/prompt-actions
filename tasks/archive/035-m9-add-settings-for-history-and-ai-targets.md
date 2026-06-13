# Task 035: Add Settings for History and AI Targets

## Goal

Add a focused React Native settings surface backed by local SQLite so users can configure whether local history is enabled and which AI handoff targets should be enabled, without changing native popup behavior in this task.

## Context

This belongs to Milestone 9: Local History and Settings. Task 033 added local history storage helpers, and Task 034 added the React Native history section. The PRD and technical design call for settings for history and AI handoff targets, with all data remaining local-first. The shared SQLite ADR chose one local database for templates, settings, AI targets, and history.

This task depends on:

- `tasks/033-m9-add-local-history-storage.md`
- `tasks/034-m9-add-history-screen.md`
- `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`
- Existing local-first privacy constraints in `AGENTS.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md`

The current native popup detects ChatGPT, Claude, and Gemini locally, but Claude/Gemini handoff actions are still placeholders. This task should persist settings for those target IDs for the full app UI and future native popup wiring, not refactor native handoff behavior yet.

## Scope

### In Scope

- Add a local SQLite settings foundation for:
  - history enabled/disabled setting
  - AI handoff target enabled/disabled settings for ChatGPT, Claude, and Gemini
- Seed safe default settings locally.
- Add a React Native settings section/component in the existing full app shell.
- Show and toggle the history enabled setting.
- Show and toggle enabled AI targets.
- Use the history enabled setting to gate the explicit React Native `Save to history` action added in Task 034.
- Keep existing saved history entries local and visible even when history saving is disabled.
- Add focused pure TypeScript tests for settings row/model conversion and any settings UI helper logic.
- Update `docs/TECHNICAL_DESIGN.md` with a concise status note that persisted settings and AI target settings now exist on the React Native side.
- Update `e2e/maestro/README.md` only if settings E2E limitations or a focused flow need documentation.

### Out of Scope

- Native Kotlin popup reads of persisted AI target settings.
- Native Kotlin popup history writes.
- Automatically saving generated prompts from template selection, copy, share, native popup use, or AI handoff.
- Reset default templates.
- Full navigation/router setup or broad app-shell redesign.
- Reordering AI targets.
- Adding custom AI target package names.
- Implementing Claude/Gemini handoff logic beyond existing placeholders.
- Changing Android manifest/activity routing.
- Adding dependencies.
- Adding backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, model execution, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; wire settings loading/status/toggles and gate explicit history save only.
- `src/features/settings/`, inspect first; add small settings types/helpers/component/tests as needed.
- `src/features/storage/`, inspect first; add local SQLite settings storage files and exports.
- `src/features/history/`, only if a small prop/message change is needed to reflect disabled history saving.
- `e2e/maestro/README.md`, only if documenting settings E2E limitations or a new focused flow.
- `docs/TECHNICAL_DESIGN.md`, update only for concise settings status.
- `tasks/035-m9-add-settings-for-history-and-ai-targets.md`.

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
- Reuse the existing SQLite singleton/queue from `src/features/storage/templateSqliteStorage.ts` rather than opening a second database connection.
- Suggested storage contract:
  - `app_settings` table with `key TEXT PRIMARY KEY NOT NULL`, `value TEXT NOT NULL`, `updated_at TEXT NOT NULL`.
  - `ai_handoff_targets` table with `id TEXT PRIMARY KEY NOT NULL`, `label TEXT NOT NULL`, `package_name TEXT NULL`, `fallback_behavior TEXT NOT NULL`, `is_enabled INTEGER NOT NULL CHECK (is_enabled IN (0, 1))`, `sort_order INTEGER NOT NULL`, `updated_at TEXT NOT NULL`.
  - Default `history_enabled` value should be `true` to preserve Task 034 behavior unless the user disables it.
  - Default AI target IDs should match the product/native IDs: `chatgpt`, `claude`, `gemini`.
  - Default package names should match current native constants: `com.openai.chatgpt`, `com.anthropic.claude`, `com.google.android.apps.bard`.
- Settings initialization should be idempotent and must not modify templates or history rows.
- Toggling history off should prevent new explicit saves and show a local status message; it should not clear or hide existing history.
- Toggling AI targets should only persist local settings in this task. Do not claim the native popup consumes them yet.
- Keep the settings UI simple: summary text, toggle buttons, and clear status/error messages are enough.
- Do not persist selected text as part of settings.
- E2E note: settings can likely be inspected in the React Native shell, but toggling persistence may require a running dev-client/Metro. Add a flow only if it fits existing Maestro setup without hidden backdoors.

## Acceptance Criteria

- [ ] Local SQLite settings storage initializes idempotently without changing template or history data.
- [ ] Default settings include history enabled and default AI target rows for ChatGPT, Claude, and Gemini.
- [ ] The full React Native app shows a settings section/component.
- [ ] User can toggle history saving on/off through an explicit settings action.
- [ ] When history saving is disabled, the React Native Save to history action does not insert a new history item and shows a clear local message.
- [ ] Existing history entries remain visible and deletable/clearable when history saving is disabled.
- [ ] User can toggle each default AI target enabled/disabled through explicit settings actions.
- [ ] AI target settings persist locally across settings reloads/app relaunches.
- [ ] The task does not change native popup AI target behavior yet and documents that gap.
- [ ] Focused unit tests cover settings storage row/model conversion or settings helper logic.
- [ ] `docs/TECHNICAL_DESIGN.md` documents the React Native settings/storage status concisely.
- [ ] No native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, dependency, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If a feasible focused Maestro settings flow is added and an emulator/device with Metro/dev-client is available, run it and record the device/emulator context.

## Manual Test Checklist

- Do not claim manual device/emulator validation unless actually performed.
- In a development build, open the React Native full app and verify the settings section appears.
- Toggle history saving off, generate a React Native prompt preview, tap Save to history, and verify no new history entry is added.
- Toggle history saving on, tap Save to history again, and verify a new local history entry appears.
- With history saving disabled, verify existing history entries can still be copied, deleted, and cleared.
- Toggle ChatGPT, Claude, and Gemini target settings, relaunch the app, and verify the toggled states persist locally.
- Verify native popup behavior is unchanged by this task.

## Risks

- Accidentally auto-saving selected text when adding settings would violate privacy expectations; keep saves explicit and gated.
- Confusing users if AI target toggles appear to affect the native popup immediately; label/copy should make clear these are stored app settings for handoff targets and future popup wiring if native popup is not updated in this task.
- Settings schema changes must stay compatible with native Kotlin future reads by using simple SQLite types and integer booleans.
- History disabled must not be destructive; do not delete existing history rows.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

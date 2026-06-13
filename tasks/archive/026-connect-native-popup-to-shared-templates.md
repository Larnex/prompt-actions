# Task 026: Connect Native Popup to Shared Templates

## Goal

Make the native Kotlin process-text popup read popup-enabled templates from the shared local SQLite template database, with a safe hardcoded fallback.

## Context

Task 023 chose SQLite as the shared local storage direction. Task 024 added the React Native-side `expo-sqlite` template storage foundation using database `prompt-actions.db` and table `prompt_templates`. Task 025 added a React Native runtime smoke check and the technical design notes that the smoke was user-reported as passing.

This task is the first native side of shared template access. It depends on the existing native popup flow, Kotlin `{{selection}}` rendering, native copy/share/handoff actions, and the React Native SQLite foundation. The popup currently uses hardcoded Kotlin templates; after this task it should prefer enabled templates from SQLite while preserving fallback behavior for empty, missing, or unreadable storage.

## Scope

### In Scope

- Inspect the existing React Native SQLite contract before native implementation.
- Add a small Kotlin storage adapter or helper that reads enabled templates from the shared SQLite database.
- Read from database `prompt-actions.db` and table `prompt_templates` using the schema from `src/features/storage/templateStorageTypes.ts` / `templateSqliteStorage.ts`.
- Query only templates where `is_enabled_in_popup = 1`.
- Order native popup templates by `sort_order ASC`, then `title COLLATE NOCASE ASC`, matching the React Native storage function.
- Map at minimum `id`, `title`, and `body` into the popup template model.
- Update `ProcessTextPopupActivity` so the template button list uses stored enabled templates when available.
- Keep the current hardcoded Kotlin templates as a fallback when the database, table, rows, or readable template bodies are unavailable.
- Add concise local error handling so storage failures do not crash the selected-text flow.
- Add or update native/resource text only if needed for a small fallback/loading/error label.
- Update `docs/TECHNICAL_DESIGN.md` only if implementation discovers or confirms a durable native database path/contract detail worth documenting.

### Out of Scope

- React Native template CRUD or management UI.
- Changing React Native storage schema unless a blocking mismatch is found and explicitly documented.
- Adding migrations beyond what is strictly needed to read the current schema.
- Writing templates from Kotlin.
- Persisting generated prompts, selected text, history, settings, or AI handoff targets.
- Changing copy, share, ChatGPT, Claude, or Gemini handoff behavior except as needed to keep the existing flow working with loaded templates.
- Changing Android `ACTION_PROCESS_TEXT` routing or launcher behavior.
- Adding new dependencies unless there is no Android platform API path and the reason is explained first.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first.
- `android/app/src/main/java/com/promptactions/app/`, inspect first; add a small Kotlin storage adapter/helper file if cleaner than expanding the Activity.
- `android/app/src/main/res/values/strings.xml`, inspect first; edit only for user-visible fallback/error text if needed.
- `src/features/storage/templateStorageTypes.ts`, inspect first only to confirm constants/schema.
- `src/features/storage/templateSqliteStorage.ts`, inspect first only to confirm database initialization/query behavior.
- `docs/TECHNICAL_DESIGN.md`, inspect first; edit only for concise confirmed native database contract notes.
- Test files under `android/` or existing test locations, inspect first, only if a practical focused test is available.

## Forbidden Files

- `ios/`
- `app.json` or `app.config.ts`
- `package.json` and `package-lock.json` unless a new dependency is explicitly justified and accepted by the task implementer’s investigation.
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/` unless the SQLite decision is contradicted by implementation findings.
- React Native product UI files such as `App.tsx` or `src/features/templates/TemplatePicker.tsx` unless only inspected.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Inspect `ProcessTextPopupActivity.kt` before changing it; preserve selected-text receipt, empty/long text handling, generated prompt preview, copy/share, and handoff behavior.
- Use Kotlin and Android platform SQLite APIs where possible.
- Do not load the React Native bridge for the contextual popup.
- Do not send selected text, templates, or generated prompts over the network.
- Treat the React Native storage contract as the source of truth:
  - database name: `prompt-actions.db`
  - table name: `prompt_templates`
  - booleans are integer `0`/`1`
  - timestamps are ISO strings
  - popup-enabled flag is `is_enabled_in_popup`
- Investigate the actual app-local database path used by `expo-sqlite` before hardcoding a path. Prefer a small helper that can explain or centralize the path choice.
- The native query should be defensive:
  - if the database file is missing, use hardcoded fallback templates;
  - if the table is missing, use hardcoded fallback templates;
  - if enabled rows are empty, use hardcoded fallback templates for now;
  - if an individual row has blank `title` or blank `body`, skip that row;
  - if the read throws, catch locally and use fallback templates.
- Keep fallback templates local and deterministic; this task should not remove the current hardcoded templates.
- If stored templates include bodies without `{{selection}}`, render them as-is using the existing replacement function; warning/validation belongs to future template management tasks.
- Keep changes small. Prefer extracting storage read logic out of the Activity if it avoids making the Activity harder to maintain.

## Acceptance Criteria

- [ ] The native popup attempts to read enabled templates from the shared SQLite database without loading React Native.
- [ ] The native read uses database `prompt-actions.db` and table `prompt_templates` according to the existing React Native schema.
- [ ] Only `is_enabled_in_popup = 1` templates are shown from storage.
- [ ] Stored templates are ordered by `sort_order ASC`, then title case-insensitively.
- [ ] Template buttons in the native popup use stored template titles and bodies when readable rows exist.
- [ ] Tapping a stored template generates a prompt using the existing Kotlin `{{selection}}` replacement.
- [ ] Missing database, missing table, unreadable database, empty enabled rows, or invalid rows do not crash the popup.
- [ ] The existing hardcoded templates remain available as fallback.
- [ ] Existing empty selected-text, long selected-text, copy, share, and ChatGPT fallback behavior is preserved.
- [ ] No selected text, generated prompts, backend, cloud, telemetry, analytics, model execution, auto-submit, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `cd android && ./gradlew :app:assembleDebug`
- If an emulator/device and installed development build are available: `npm run e2e:maestro`
- If command names or Android build setup differ, inspect the relevant scripts before running alternatives.

## Manual Test Checklist

- Launch the React Native app in an Android development build and run/observe the existing storage smoke so default templates are seeded.
- From a supported Android selected-text source, select text and tap `Prompt Actions`.
- Confirm the native popup opens rather than the React Native shell.
- Confirm template buttons reflect stored enabled templates when the database has readable enabled rows.
- Tap a stored template and confirm the generated prompt includes the selected text in place of `{{selection}}`.
- Confirm Copy copies the full generated prompt.
- Confirm More apps/share receives the full generated prompt.
- Confirm ChatGPT handoff fallback behavior still copies/opens safely if tested and ChatGPT is available.
- Confirm normal app icon launch still opens the React Native app.
- Confirm the popup does not crash if the database has not been initialized yet; it should show fallback templates.
- Confirm long selected text still remains scrollable and handoff buttons remain reachable.
- Do not claim device/emulator validation unless it was actually performed.

## Risks

- The native code may use the wrong SQLite file path for `expo-sqlite` and silently fall back forever.
- Reading storage on popup startup could make the contextual flow slower if implemented inefficiently.
- Schema constants can drift between TypeScript and Kotlin.
- Empty/corrupt local database states could crash the popup if not caught defensively.
- Stored template ordering or enabled filtering may differ from the React Native storage contract.
- Expanding this into template management would make the task too large.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 024: Implement Shared Template Storage Foundation

## Goal

Create the first SQLite-backed local template storage foundation in React Native so future tasks can connect both the native popup and full app to one shared template source.

## Context

Task 023 documented the shared-storage decision in `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`: use SQLite, with React Native accessing it through `expo-sqlite` and the native Kotlin popup reading the same app-local database later. Tasks 010–022 proved the native contextual popup flow with hardcoded Kotlin templates. This task starts persistence, but does not yet replace native popup hardcoded templates or build template-management UI.

## Scope

### In Scope

- Add the minimal Expo SQLite dependency needed for React Native-side storage.
- Define a stable database name and template table schema that Kotlin can read in a later task.
- Add a small TypeScript storage module for:
  - opening/initializing the database,
  - creating the template table if missing,
  - seeding default templates when the table is empty,
  - reading all templates,
  - reading popup-enabled templates ordered by `sortOrder`, then title,
  - upserting templates for future management UI.
- Map existing default templates into the persistent template model.
- Add focused unit tests for pure mapping/normalization logic where possible.
- Document any database/table contract in code comments or a concise technical-design update if needed.

### Out of Scope

- Connecting `ProcessTextPopupActivity` to SQLite.
- Adding Kotlin SQLite storage adapters.
- Replacing hardcoded native popup templates.
- Building React Native template CRUD UI.
- Adding history storage.
- Adding settings or AI handoff target persistence.
- Adding backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, or broad Android permissions.

## Allowed Files

- `package.json`
- `package-lock.json`
- `src/features/templates/`, inspect first.
- `src/features/storage/` or `src/storage/`, inspect first; create only if no suitable storage directory exists.
- `docs/TECHNICAL_DESIGN.md`, inspect first; edit only for a concise database contract note if implementation creates one.
- Test files colocated with new pure TypeScript helpers.

## Forbidden Files

- `android/` unless the task is explicitly narrowed further by the user before implementation.
- `ios/`
- `app.json` or `app.config.ts`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/` unless a contradiction is discovered that must be corrected before implementation.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md` before editing.
- Inspect existing template types and default template data before introducing new models.
- Use TypeScript and avoid `any`.
- Prefer Expo-documented `expo-sqlite` APIs; do not guess API names.
- Install the dependency with the Expo-compatible command, not a random version.
- Keep the schema minimal and explicit. The template table should support the PRD model fields needed now:
  - `id`
  - `title`
  - `category`
  - `body`
  - `is_favorite`
  - `is_default`
  - `is_enabled_in_popup`
  - `sort_order`
  - `created_at`
  - `updated_at`
- Use integer `0`/`1` storage for boolean flags so native Android reads are simple.
- Use ISO strings for timestamps.
- Use a stable database filename that future Kotlin code can target.
- Seeding must be idempotent: initializing storage multiple times must not duplicate default templates.
- Preserve local-first privacy. Storage initialization must not send selected text, templates, or generated prompts off-device.
- Keep the native popup fallback behavior intact; this task should not change selected-text routing or popup behavior.

## Acceptance Criteria

- [ ] `expo-sqlite` is added with an Expo-compatible version and the lockfile is updated.
- [ ] A React Native-side SQLite initialization function creates the templates table if missing.
- [ ] Default templates can be seeded without creating duplicates on repeated initialization.
- [ ] A read function returns all stored templates mapped to TypeScript template objects without `any`.
- [ ] A read function returns only popup-enabled templates in deterministic order.
- [ ] An upsert function exists for future template-management UI.
- [ ] Existing default template behavior and tests are not removed.
- [ ] No native popup routing, Kotlin popup UI, handoff behavior, backend, cloud, telemetry, or model execution is added.

## Commands To Run

- Inspect `package.json` first.
- `npx expo install expo-sqlite`
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If native dependency installation changes Android build behavior and an emulator/build environment is available: `cd android && ./gradlew :app:assembleDebug`

## Manual Test Checklist

- Launch the React Native app in a development build if available and confirm startup does not regress.
- Confirm selected-text popup behavior is unchanged because this task does not connect the popup to storage.
- Confirm repeated app/storage initialization does not duplicate default templates.
- Native selected-text emulator/device testing is not required for this task unless native build or runtime behavior changes unexpectedly.

## Risks

- Choosing an `expo-sqlite` API shape that does not match Expo SDK 56.
- Creating a database path/name that Kotlin cannot locate later.
- Duplicating default templates during repeated initialization.
- Expanding scope into native popup integration before the foundation is validated.
- Accidentally changing the current hardcoded native popup flow while adding storage.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

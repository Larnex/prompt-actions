# Task 025: Add React Native Storage Runtime Smoke

## Goal

Add a small React Native runtime smoke check that proves the SQLite template storage can initialize, seed defaults, and read templates inside the development build.

## Context

Task 024 added the React Native-side SQLite storage foundation using `expo-sqlite`, with database `prompt-actions.db` and table `prompt_templates`. Automated checks pass, but storage has not been exercised at runtime in the app. This task validates the foundation before native Kotlin reads the same database in a later task.

This depends on Task 024 being implemented.

## Scope

### In Scope

- Add a minimal development/debug-only storage smoke surface in the React Native app shell.
- On app startup or button press, call the existing storage functions to:
  - initialize template storage,
  - read all stored templates,
  - read popup-enabled templates,
  - run initialization a second time and confirm default templates were not duplicated.
- Display a concise local status in the React Native app:
  - pending/running state,
  - success with counts,
  - failure message if storage throws.
- Keep the smoke UI clearly labeled as a debug/storage validation surface.
- Add or adjust focused tests only if new pure helper logic is introduced.
- Document manual runtime result in the final response; update docs only if the implementation creates a reusable validation detail worth preserving.

### Out of Scope

- Connecting the native Kotlin popup to SQLite.
- Adding Kotlin SQLite adapters.
- Replacing hardcoded native popup templates.
- Building template CRUD or management UI.
- Persisting history, settings, or AI handoff targets.
- Changing selected-text process routing.
- Changing Android manifest/activity behavior.
- Adding new dependencies.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, or broad Android permissions.

## Allowed Files

- `App.tsx`, inspect first.
- `src/features/storage/`, inspect first.
- `src/features/templates/`, inspect first only if needed for counts or constants.
- Test files colocated with any new pure helper logic.
- `docs/TECHNICAL_DESIGN.md`, inspect first; edit only if a concise validation note is genuinely useful.

## Forbidden Files

- `android/`
- `ios/`
- `app.json` or `app.config.ts`
- `package.json`
- `package-lock.json`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/TECHNICAL_DESIGN.md`, and Task 024 before editing.
- Inspect `App.tsx` and `src/features/storage/` before modifying them.
- Keep the smoke UI small and visually secondary; do not redesign the app shell.
- Use TypeScript and avoid `any`.
- Do not create a general template-management abstraction in this task.
- Do not write selected text, generated prompts, or handoff data into SQLite.
- The smoke should verify idempotency by comparing template counts before and after a repeated initialization call in the same runtime session.
- If the storage API needs a tiny helper for the smoke, keep it generic enough to reuse in later storage integration but do not broaden scope.
- Preserve the current native popup behavior and React Native selected-text debug shell behavior.

## Acceptance Criteria

- [ ] The React Native app exposes a clearly labeled storage smoke status/action in the debug shell.
- [ ] The smoke initializes SQLite template storage at runtime without crashing the app.
- [ ] The smoke reads all stored templates and reports a count greater than zero.
- [ ] The smoke reads popup-enabled templates and reports a count greater than zero.
- [ ] Re-running initialization in the smoke does not increase the template count.
- [ ] Storage errors are caught and shown as a local failure state.
- [ ] No selected text or generated prompt content is written to storage.
- [ ] No native Android files, manifest routing, dependencies, backend, cloud, telemetry, or model execution are changed.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If the runtime smoke is manually tested in a development build, use `npm run android` or an already installed dev build with Metro as appropriate.
- Do not run `npx expo install` or modify dependencies for this task.

## Manual Test Checklist

- Launch the React Native app in an Android development build or emulator.
- Confirm the storage smoke surface is visible and clearly labeled as debug/storage validation.
- Run or observe the smoke check.
- Confirm success shows nonzero all-template and popup-enabled-template counts.
- Trigger the smoke again and confirm the count does not increase.
- Confirm normal app icon launch still opens the React Native app.
- Confirm selected-text native popup behavior is unchanged if you test it.
- Do not claim selected-text or native popup manual validation unless actually tested on an emulator/device.

## Risks

- Accidentally turning a temporary smoke surface into product UI.
- Runtime behavior may differ from TypeScript tests because `expo-sqlite` requires a native/development build.
- A failed or corrupt local database could reveal fallback behavior that needs a later repair/reset task.
- The smoke may prove React Native storage works without proving Kotlin can read the same file path.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 032: Clean Up React Native Maestro E2E

## Goal

Make the React Native template-management Maestro smoke test less brittle by using stable React Native `testID` selectors, deterministic app-state reset, YAML-owned dev-client launch, and a minimal adb wrapper only where Android `ACTION_PROCESS_TEXT` extras are required.

## Context

This belongs to Milestone 8: Full Template Management. Tasks 029-031 added React Native template management CRUD backed by shared SQLite, but the current React Native Maestro smoke relies on ambiguous visible-text selectors, accumulated app state, and a shell script that owns too much launch behavior.

Current Maestro documentation for React Native recommends targeting stable `testID` selectors when possible. Maestro also supports `clearState` for resetting Android app data and `openLink` for deep-link startup. The native popup still needs a small adb wrapper because this repo validates `ACTION_PROCESS_TEXT` by launching `ProcessTextPopupActivity` with intent extras.

This task must preserve the existing native process-text smoke tests and local-first privacy constraints.

## Scope

### In Scope

- Add stable `testID` props to the React Native template management/editor controls used by the template-editor Maestro smoke.
- Update the React Native template-editor Maestro flow to prefer `id` selectors over ambiguous visible text for controls.
- Add deterministic app state reset to the React Native template-editor Maestro flow using Maestro YAML.
- Move React Native dev-client startup into Maestro YAML via `openLink` instead of launching the full app from bash.
- Simplify `run-template-editor-smoke.sh` so bash handles device selection, wake/unlock best effort, install check, `adb reverse`, and native `ACTION_PROCESS_TEXT` launch only.
- Keep native popup sync validation in the same runner after the React Native flow creates a popup-enabled template.
- Update `e2e/maestro/README.md` with the cleaned-up E2E contract and limitations.
- Update `docs/TECHNICAL_DESIGN.md` only if needed to describe the cleaned-up E2E setup.

### Out of Scope

- Rewriting all native popup Maestro flows.
- Adding a new E2E framework or package dependency.
- Adding Detox/Appium.
- Adding a production preview build profile.
- Changing Android manifest/activity behavior.
- Changing native popup Kotlin UI or handoff behavior.
- Changing template CRUD product behavior beyond `testID` props.
- Adding backend, cloud sync, telemetry, model execution, auto-submit, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; edit only if a top-level test hook is needed.
- `src/features/templates/TemplateManagementList.tsx`, inspect first; add stable `testID` props only.
- `src/features/templates/TemplateEditor.tsx`, inspect first; add stable `testID` props only.
- `e2e/maestro/template-editor.yaml`
- `e2e/maestro/template-editor-popup-sync.yaml`, only if selector updates are needed.
- `e2e/maestro/run-template-editor-smoke.sh`
- `e2e/maestro/README.md`
- `docs/TECHNICAL_DESIGN.md`, only for concise status update.
- `tasks/032-m8-clean-up-react-native-maestro-e2e.md`

## Forbidden Files

- `android/` implementation files.
- `ios/`
- `app.json` or `app.config.ts`
- `package.json` and `package-lock.json`, except for inspection; do not add dependencies.
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/TECHNICAL_DESIGN.md`, and existing `e2e/maestro/` files before editing.
- Use React Native `testID` props for Maestro selectors. Do not change visible copy only for test convenience.
- Keep user-visible text assertions where they validate user-facing feedback, but use `id` selectors for tapping controls and text inputs.
- The template-editor flow should begin from a deterministic state using Maestro `clearState`, then open the Expo development build through the existing dev-client deep link using `openLink`.
- Keep the dev-client URL local and deterministic for the MVP: `exp+prompt-actions://expo-development-client/?url=http%3A%2F%2F127.0.0.1%3A8081%3FdisableOnboarding%3D1`.
- Keep `adb reverse tcp:8081 tcp:8081` in the runner because the dev client still needs Metro from the emulator/device.
- Keep `ACTION_PROCESS_TEXT` launch in bash because the native popup sync check needs Android intent action/type/extras and a component target.
- Do not add dependencies.
- Preserve privacy: E2E test text must remain deterministic local fixture text and must not trigger third-party handoff.

## Acceptance Criteria

- [ ] React Native template management/editor controls used by the Maestro flow have stable `testID` props.
- [ ] `template-editor.yaml` launches the React Native app through Maestro YAML rather than bash.
- [ ] `template-editor.yaml` resets app state deterministically before creating test data.
- [ ] `template-editor.yaml` uses `id` selectors for create, search, edit, duplicate, delete, category, input, toggle, and save controls.
- [ ] The template-editor flow covers create validation, warning-only missing `{{selection}}`, create, edit, duplicate, cancel delete, and confirm delete.
- [ ] The native popup sync check still runs after the React Native flow and validates the created popup-enabled template is visible in the native popup.
- [ ] `run-template-editor-smoke.sh` no longer constructs or opens the React Native dev-client deep link in bash.
- [ ] `run-template-editor-smoke.sh` keeps only minimal adb responsibilities, including install check, wake/unlock best effort, Metro reverse, and native process-text intent launch.
- [ ] E2E README documents the cleaned-up split between YAML-owned React Native launch and adb-owned native process-text launch.
- [ ] No new dependencies, native Android behavior changes, backend, cloud sync, telemetry, model execution, auto-submit, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If an emulator/device, installed development build, and Metro dev server are available: `npm run e2e:maestro:template-editor`
- If command names differ, inspect `package.json` and run the smallest equivalent checks.

## Manual Test Checklist

- Do not claim manual device/emulator validation unless actually performed.
- If the E2E command runs, record the device/emulator ID and whether Metro/dev-client were available.
- Confirm the React Native flow starts from a clean app state and creates deterministic test data.
- Confirm the flow uses stable ids for control interaction rather than ambiguous visible text.
- Confirm the native popup sync step still launches `ACTION_PROCESS_TEXT` and does not trigger copy/share/AI handoff.

## Risks

- Expo development-build startup still depends on Metro availability; this task improves launch ownership but does not create a production preview build.
- `clearState` removes local SQLite data, so the flow must create all data it needs during the run.
- Maestro `id` support depends on React Native `testID` mapping; selectors should be verified on emulator/device when available.
- Native process-text launch still needs adb because Maestro does not directly express this repo's custom intent extras in YAML.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

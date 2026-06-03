# Task 000: Initialize Expo Development Build Foundation

## Goal

Create the minimal Android-first Expo TypeScript project foundation needed for future native Android `ACTION_PROCESS_TEXT` work.

## Context

The repository is currently mostly empty and contains only agent configuration and docs. The implementation plan starts with project setup/debug tooling because the MVP depends on Android native behavior that cannot be validated in Expo Go. This task is the first task and has no previous implementation dependency.

## Scope

### In Scope

- Choose and establish one package manager for the project.
- Initialize a minimal Expo React Native app using TypeScript.
- Configure the app for Android-first development builds.
- Add baseline scripts for starting the app, running Android, typechecking, and linting where feasible.
- Add a minimal screen that renders successfully.
- Add or update setup documentation only if needed to explain the development-build workflow.
- Keep generated/native setup minimal and inspect generated files before making any manual changes.

### Out of Scope

- Android `ACTION_PROCESS_TEXT` implementation.
- Native Android intent filters or activity changes for selected text.
- Template picker, template CRUD, prompt preview, history, or settings.
- Local storage/state management decisions beyond what Expo initialization requires.
- Backend, cloud sync, accounts, analytics, telemetry, OpenAI API execution, or ChatGPT automation.
- iOS-specific implementation.
- UI polish beyond a minimal working screen.

## Allowed Files

- `package.json`
- Package-manager lockfile, depending on chosen package manager.
- Expo/React Native config files, inspect first:
  - `app.json` or `app.config.*`
  - `tsconfig.json`
  - `babel.config.*`
  - `metro.config.*`
  - `eas.json` if needed for development builds
- App source files/directories created by initialization, inspect first:
  - `App.tsx`
  - `index.ts`
  - `app/`
  - `src/`
  - `assets/`
- Lint/config files, inspect first:
  - `eslint.config.*`
  - `.eslintrc*`
- Documentation files if needed:
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md` only if a discovered setup fact contradicts the plan

## Forbidden Files

- Do not implement or manually edit Android process-text behavior in `android/` for this task.
- Do not create or modify backend/cloud/API files.
- Do not add iOS-specific product behavior.
- Do not modify secrets, tokens, or local environment files.
- Do not modify `.git/` contents.
- Do not modify `.pi/` or `.agents/` files unless explicitly required by the harness.

## Implementation Notes

- Follow `AGENTS.md`: Android-first, TypeScript, local-first, small diffs, no backend, no iOS MVP work.
- Follow `docs/PRD.md`: the first technical priority is proving Android selected-text entry, but this task only prepares the foundation.
- Follow ADR `docs/adr/2026-06-03-use-expo-development-build-android-mvp.md`: use Expo development build, not Expo Go-only, as the target path.
- If using an Expo initializer, inspect the generated structure before additional edits.
- Prefer documented Expo commands and current recommended setup.
- Keep the initial UI simple and testable; it only needs to prove the app renders.
- Do not introduce storage, navigation, state management, or template dependencies yet unless the initializer requires them.
- If command names differ by package manager, keep scripts discoverable in `package.json`.

## Acceptance Criteria

- [ ] A package manager is chosen and represented by exactly one lockfile.
- [ ] `package.json` exists.
- [ ] `package.json` includes scripts for start and Android development.
- [ ] `package.json` includes a TypeScript validation script, or the final response explains why not yet feasible.
- [ ] `package.json` includes a lint script, or the final response explains why not yet feasible.
- [ ] Expo/React Native TypeScript app structure exists.
- [ ] A minimal app screen renders in source code.
- [ ] Android development-build path is configured or documented well enough for the next native spike.
- [ ] No `ACTION_PROCESS_TEXT` implementation is added.
- [ ] No backend, cloud, OpenAI API, telemetry, template CRUD, storage, or iOS product work is added.

## Commands To Run

Inspect `package.json` first, then run the smallest relevant commands available. Expected commands after setup may include:

- Package install command for the chosen package manager.
- Start or config validation command, if practical.
- TypeScript validation command from `package.json`.
- Lint command from `package.json`.
- Android development command from `package.json` if an emulator/device and local environment are available.

If Android cannot be run locally, explain the blocker and still run static validation commands.

## Manual Test Checklist

- [ ] Confirm the app can be started with the documented start command, if local environment permits.
- [ ] Confirm the minimal screen renders in an Android emulator/device, if available.
- [ ] Confirm the setup is for an Expo development build path, not Expo Go-only validation.
- [ ] Confirm no selected-text contextual menu behavior is expected yet in this task.

## Risks

- Expo initializer may generate more files than expected; inspect before making manual changes.
- Development-build setup may require local Android SDK/emulator configuration that is not available.
- Adding native files too early could blur scope with the next `ACTION_PROCESS_TEXT` spike.
- Package manager choice affects future commands and lockfile consistency.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

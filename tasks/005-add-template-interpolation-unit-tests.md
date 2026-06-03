# Task 005: Add Template Interpolation Unit Tests

## Goal

Add a focused unit test setup and tests that prove local `{{selection}}` template interpolation works correctly.

## Context

Task 004 added hardcoded local templates and pure TypeScript interpolation helpers under `src/features/templates/`. This task follows Milestone 2 from `docs/IMPLEMENTATION_PLAN.md`, which calls for unit tests for pure template interpolation logic before the template picker UI depends on it.

## Scope

### In Scope

- Add a minimal test runner setup for pure TypeScript unit tests.
- Add a `test` script to `package.json`.
- Add focused tests for template interpolation helpers.
- Test single `{{selection}}` replacement.
- Test multiple `{{selection}}` replacements in one template body.
- Test selected-text whitespace and line breaks are preserved exactly.
- Test whitespace-only selected text returns the explicit empty-selection result.
- Test `templateIncludesSelectionVariable` for present and missing variables.
- Update the npm lockfile for any intentionally added dev dependency.

### Out of Scope

- UI tests, React Native component tests, snapshot tests, E2E tests, Android emulator tests, or native Android validation.
- Template picker UI, search, favorites UI, prompt preview/edit, copy/share, ChatGPT handoff, storage, history, settings, or template CRUD.
- Changes to template behavior beyond narrow fixes needed to satisfy Task 004 behavior.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, third-party text submission, or iOS behavior.

## Allowed Files

- `package.json`
- `package-lock.json`
- Test config files at the repo root, inspect first
- `src/features/templates/` test files, inspect first
- `src/features/templates/templateInterpolation.ts` only for narrowly scoped fixes discovered by tests
- `src/features/templates/` type/export files only if needed for test imports, inspect first

## Forbidden Files

- `android/`
- `ios/`
- `App.tsx`
- `app.json` or `app.config.ts`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Storage, history, backend, telemetry, analytics, OpenAI API, ChatGPT automation, or native bridge files
- Secret, token, credential, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: keep changes small, use TypeScript, avoid `any`, and do not broaden product scope.
- Read this task, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md` before editing.
- Inspect `package.json` first and use npm, the existing package manager.
- A lightweight dev-only test dependency is allowed because no test runner exists yet.
- Prefer a simple TypeScript-friendly runner for pure logic tests. Do not add React Native testing libraries unless strictly necessary.
- Keep tests independent of Android, Expo runtime, React Native components, native modules, and emulator/device state.
- Do not persist selected text and do not send selected text or generated prompts over the network.
- If tests reveal an interpolation bug, fix only the helper logic needed to satisfy Task 004 behavior. Do not add future template variables.

## Acceptance Criteria

- [ ] `package.json` has a `test` script for focused unit tests.
- [ ] Any added dependency is dev-only, minimal, and represented in `package-lock.json`.
- [ ] Unit tests cover single `{{selection}}` replacement.
- [ ] Unit tests cover multiple `{{selection}}` replacements.
- [ ] Unit tests prove selected-text line breaks and whitespace are preserved exactly.
- [ ] Unit tests cover whitespace-only selected text returning `status: "empty-selection"`.
- [ ] Unit tests cover `templateIncludesSelectionVariable` for present and missing variables.
- [ ] Tests do not require React Native runtime, Android emulator/device, network, backend, or Expo Go.
- [ ] No UI, native Android, storage, backend, telemetry, OpenAI API, ChatGPT automation, or iOS behavior is added.
- [ ] `npm run test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.

## Commands To Run

Inspect `package.json` first. Expected commands:

- `npm run test`
- `npm run typecheck`
- `npm run lint`

Do not run `npm run android` unless needed to investigate an unexpected setup issue; no Android manual validation should be claimed for this task.

## Manual Test Checklist

- [ ] Inspect the test cases and confirm they exercise the MVP `{{selection}}` contract from the PRD.
- [ ] Confirm tests use local strings only and do not require selected text from Android.
- [ ] Confirm multiline selected text is asserted exactly, not loosely matched.
- [ ] Confirm the test setup does not introduce React Native UI, native Android, backend, telemetry, OpenAI API, or ChatGPT automation behavior.
- [ ] Confirm no Android emulator/device validation is claimed for this pure unit-test task.

## Risks

- Adding a React Native-heavy test stack could introduce avoidable setup complexity for pure TypeScript logic.
- Test configuration could accidentally lint or typecheck generated/native files differently than existing scripts.
- Over-testing future template variables could broaden scope beyond MVP `{{selection}}`.
- Changing interpolation behavior to satisfy tests could accidentally trim or normalize selected text.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

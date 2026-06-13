# Task 037: Add Reset Default Templates E2E Validation

## Goal

Add a focused Maestro development-build validation flow for reset-default-template behavior so Task 036 is no longer documented as manual-only.

## Context

This belongs to Milestone 9: Local History and Settings. Task 036 added the React Native settings action that restores bundled default templates while preserving custom templates, history, and settings. `e2e/maestro/README.md` currently says reset-default-template behavior is not automated end-to-end and still needs manual validation in a development build.

This task depends on:

- `tasks/036-m9-add-reset-default-templates-action.md`
- Existing React Native Maestro setup under `e2e/maestro/`
- Existing local-first privacy constraints in `AGENTS.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md`

Preserve the existing React Native template-management flows, shared Maestro subflows, native popup flows, SQLite reset helper behavior, and local-first privacy model.

## Scope

### In Scope

- Add one focused Maestro flow that validates reset default templates from the React Native settings section in a development build.
- Use existing app UI and test IDs only; do not add hidden test backdoors.
- Validate the strongest practical e2e signals:
  - a custom user template can be created before reset
  - a bundled default template can be deleted before reset
  - reset requires explicit confirmation
  - canceling reset leaves the flow in a safe state
  - confirming reset reports success
  - the deleted default template appears again after reset
  - the custom template remains after reset
  - at least one settings value/toggle remains usable after reset
- Update `e2e/maestro/README.md` to list and document the new reset flow and remove/replace the stale manual-only reset limitation.
- Keep any remaining non-automated behavior documented honestly.

### Out of Scope

- Product code changes unless the Maestro flow exposes a small blocking testID/label issue that cannot be validated otherwise.
- Hidden test-only seed/reset backdoors.
- New dependencies.
- Native Android activity/manifest changes.
- Changing SQLite schema, storage helper behavior, settings behavior, history behavior, or template CRUD behavior.
- Automating source-app selected-text menus.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, model execution, auto-submit, accessibility automation, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `e2e/maestro/`, inspect first; add exactly one focused reset-default-templates flow and reuse shared subflows where practical.
- `e2e/maestro/README.md`, update the flow list, coverage, run instructions, and remaining limitations only as needed.
- `tasks/037-m9-add-reset-default-templates-e2e-validation.md`.
- Product files only if a tiny testability fix is required after inspection; document why before editing.

## Forbidden Files

- `android/` implementation files.
- `ios/`.
- `app.json` or `app.config.ts`.
- `package.json` and `package-lock.json`, except for inspection; do not add dependencies or scripts.
- `docs/PRD.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/TECHNICAL_DESIGN.md`, unless implementation finds it now incorrectly describes reset validation/tooling.
- `docs/adr/`.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `tasks/036-m9-add-reset-default-templates-action.md`, `e2e/maestro/README.md`, and existing Maestro flows before editing.
- Prefer adding `e2e/maestro/template-reset-defaults.yaml` or a similarly focused name.
- Start from `_shared/open-template-management.yaml` so the flow uses `clearState`, opens the Expo development client URL, and waits for `template-management-root`.
- Prefer deterministic existing labels/test IDs:
  - create a custom template with `template-management-create-button` and editor test IDs
  - search for `Summarize` as a bundled default template
  - delete through `template-management-delete-button` and confirmation IDs
  - scroll to `settings-section-root`
  - use reset button IDs from `SettingsSection`
- Avoid verifying exact SQLite internals from Maestro. Validate user-visible state transitions and preservation instead.
- If history preservation cannot reasonably be automated without generating/saving a prompt or a hidden test fixture, keep that as a documented limitation and rely on existing unit/storage coverage plus manual validation.
- Do not send selected text, prompts, or test data to third-party services.

## Acceptance Criteria

- [ ] A focused Maestro reset-default-templates flow exists under `e2e/maestro/`.
- [ ] The flow uses the existing development-build startup/shared setup.
- [ ] The flow creates a custom user template before reset.
- [ ] The flow deletes a bundled default template before reset.
- [ ] The flow verifies reset asks for explicit confirmation and supports canceling.
- [ ] The flow confirms reset and verifies the local success message.
- [ ] The flow verifies the deleted default template is restored after reset.
- [ ] The flow verifies the custom user template remains after reset.
- [ ] The flow verifies at least one settings value/toggle remains available/usable after reset.
- [ ] `e2e/maestro/README.md` documents the new flow, how to run it, what it covers, and any remaining manual limitation.
- [ ] No product behavior, native Android behavior, backend, cloud sync, telemetry, model execution, auto-submit, dependency, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If an emulator/device with the development build and Metro is available, run:
  - `npm run e2e -- e2e/maestro/template-reset-defaults.yaml`

## Manual Test Checklist

- Do not claim manual device/emulator validation unless actually performed.
- If Maestro cannot run in the current environment, document why and leave the exact command above for development-build validation.
- If running manually instead of Maestro, use a development build to verify:
  - reset asks for confirmation before changing templates
  - canceling reset does not restore a deleted default
  - confirming reset restores deleted/edited bundled defaults
  - a custom user template remains after reset
  - settings toggles and existing history remain unchanged

## Risks

- Maestro selectors may accidentally target the wrong repeated action button after search; keep search queries narrow and assert visible titles before tapping actions.
- Long React Native screens can make settings controls hard to reach; use `scrollUntilVisible` with test IDs.
- History preservation is hard to validate without generating a full prompt in the React Native shell or adding a hidden fixture; do not add a backdoor just for this task.
- Resetting default `isEnabledInPopup` values can change what the native popup displays, but only through the explicit existing reset action.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

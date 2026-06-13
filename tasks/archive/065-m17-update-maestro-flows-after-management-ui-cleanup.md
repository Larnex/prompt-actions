# Task 065: Update Maestro Flows After Management UI Cleanup

## Goal

Update focused Maestro coverage and E2E documentation so the React Native management UI cleanup from Milestone 17 is validated by stable flows that match the current product copy and selectors.

## Context

This task belongs to Milestone 17 from `docs/IMPLEMENTATION_PLAN.md`: React Native full-app management UI cleanup implementation. It follows `tasks/063-m17-polish-template-management-empty-and-error-states.md` and `tasks/064-m17-clean-up-react-native-selected-text-debug-ui.md`.

The native Kotlin popup remains the Android selected-text flow. The React Native app remains the management surface for templates, history, settings, and local prompt drafts. The cleanup changed visible copy and removed the debug storage smoke card, so Maestro flows should explicitly cover the updated management shell without relying on stale MVP/debug text.

## Scope

### In Scope

- Inspect existing React Native Maestro flows for stale management UI copy, removed debug UI, or brittle selectors after the Milestone 17 cleanup.
- Add or update one focused React Native Maestro flow that validates the cleaned-up management shell copy, local draft copy, settings AI-target helper copy, and absence of the old storage smoke UI where practical.
- Update existing React Native Maestro flows only when their assertions are stale or brittle because of the management UI cleanup.
- Update `e2e/maestro/README.md` so the new/updated flow is documented with the existing run pattern.
- Preserve existing stable `testID`-based selectors.

### Out of Scope

- Product UI changes unless a tiny selector/copy bug blocks feasible Maestro validation.
- Template CRUD behavior changes.
- Settings, history, storage schema, migrations, or native popup behavior changes.
- Native Android/Kotlin, config plugin, Gradle, manifest, or process-text routing changes.
- Backend, cloud sync, telemetry, analytics, OpenAI/model API execution, auto-submit, accessibility automation, iOS behavior, secrets, or local environment changes.
- Dependency changes.

## Allowed Files

- `e2e/maestro/*.yaml`.
- `e2e/maestro/_shared/*.yaml`, only if needed to reuse or fix existing React Native launch/setup patterns.
- `e2e/maestro/README.md`.
- `App.tsx`, only if a tiny stable-selector or copy issue blocks the focused E2E validation.
- `src/features/templates/TemplatePicker.tsx`, only if a tiny stable-selector or copy issue blocks the focused E2E validation.
- `src/features/settings/SettingsSection.tsx`, only if a tiny stable-selector or copy issue blocks the focused E2E validation.
- This task file, only for checklist corrections.

## Forbidden Files

- `android/`.
- `plugins/`.
- `ios/`.
- `app.json`, `app.config.ts`, Gradle files, dependency files, package manager files.
- `docs/adr/`.
- `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and other product/architecture docs unless implementation findings contradict current docs.
- Backend, telemetry, analytics, OpenAI/model API, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/REACT_NATIVE_MANAGEMENT_UI_CLEANUP_AUDIT.md`, and `e2e/maestro/README.md` before editing.
- Use the existing Maestro pattern: React Native flows run through `npm run e2e -- <flow>` and launch via `_shared/open-template-management.yaml`.
- Prefer `testID` selectors for controls and root surfaces. Use visible text assertions for product copy that this task intentionally locks down.
- Keep the new flow focused on the cleanup outcome; do not duplicate full template CRUD, history, or reset flows already covered elsewhere.
- If asserting absence of the removed debug UI is supported by Maestro in this repo, assert that `Storage runtime smoke` and `Run storage smoke` are not visible after launch. If it is not reliable, document the limitation in the flow comments or README and cover the positive replacement copy instead.
- Preserve local-first privacy. E2E text must not be sent to third-party services; do not trigger share sheets or AI handoff actions in this task.
- Do not change native popup selected-text behavior.

## Acceptance Criteria

- [ ] Existing React Native Maestro flows are inspected for stale Milestone 17 management UI copy/selectors.
- [ ] A focused Maestro flow exists for the cleaned-up React Native management shell and uses existing dev-client launch/setup patterns.
- [ ] The focused flow asserts current management-shell copy explaining that Android selected-text actions open the native popup.
- [ ] The focused flow asserts current local draft/template preview copy.
- [ ] The focused flow asserts current settings AI-target helper copy.
- [ ] The focused flow validates the removed storage smoke UI is not present, either with a reliable negative assertion or documented practical limitation plus positive replacement assertions.
- [ ] `e2e/maestro/README.md` lists the new/updated flow and its run command.
- [ ] No native Android, storage schema, dependency, backend, telemetry, model/API execution, auto-submit, or iOS behavior is added.

## Commands To Run

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `git diff --check`
- If an emulator/device with the development build and Metro is available: `npm run e2e -- e2e/maestro/management-ui-cleanup.yaml`

## Manual Test Checklist

- Launch the React Native app in an Android development build.
- Confirm normal launcher behavior opens the React Native full app, not the native selected-text popup.
- Confirm the app header says the full app manages templates, history, settings, and local prompt drafts.
- Confirm the `Storage runtime smoke` card and `Run storage smoke` action are not visible in normal UI.
- Confirm local draft preview copy does not imply Android selected-text enters the React Native picker.
- Confirm settings copy says native popup reads AI target toggles when available.
- Do not claim emulator/device or Maestro validation unless it was actually performed and device/emulator details are recorded.

## Risks

- Overly broad E2E assertions could make flows brittle against harmless copy polish.
- Negative assertions can be unreliable if the old debug UI is merely offscreen; prefer checking after launch/top-of-screen and document limits if needed.
- Changing product code just for tests could reintroduce scope creep.
- Privacy regression if E2E triggers copy/share/AI handoff instead of only asserting local UI copy.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

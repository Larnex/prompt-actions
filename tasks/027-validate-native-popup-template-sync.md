# Task 027: Validate Native Popup Template Sync

## Goal

Verify and document that the native Kotlin popup reads enabled prompt templates from shared SQLite storage and still falls back safely when shared templates are unavailable.

## Context

Task 026 connected `ProcessTextPopupActivity` to the shared `expo-sqlite` template database (`prompt-actions.db`, table `prompt_templates`) while preserving hardcoded fallback templates. The user manually verified that templates from the app/shared storage render in the native popup, but the result is not yet captured in a focused validation record and fallback cases have not been explicitly documented.

This task depends on Tasks 023–026: SQLite storage decision, React Native storage foundation, runtime storage smoke, and native popup shared-template read integration.

## Scope

### In Scope

- Inspect current package scripts and existing native popup/SQLite files before validation.
- Run the smallest relevant automated checks for the existing implementation.
- Inspect Android manifest and native popup/storage code to confirm routing and shared-template behavior.
- Perform or guide a focused Android emulator/device validation pass for:
  - shared SQLite templates shown in the native popup,
  - disabled popup templates hidden if a reliable setup path exists,
  - generated prompt uses selected text through `{{selection}}`,
  - copy/share still use the full generated prompt,
  - app icon still opens React Native full app,
  - fallback templates appear when shared storage is unavailable or not initialized.
- Update `docs/MANUAL_TEST_RESULTS.md` with dated Task 027 results and any untested cases.
- Optionally add a very small Maestro smoke or manual-test note only if it can validate the current behavior without broad app changes.

### Out of Scope

- Changing product UI or native popup behavior.
- Adding template CRUD or management UI.
- Changing the SQLite schema or storage contract.
- Adding migrations.
- Writing templates from Kotlin.
- Persisting selected text, generated prompts, history, settings, or AI targets.
- Adding dependencies.
- Changing Android manifest routing unless validation discovers a blocking mismatch and the user explicitly approves implementation scope.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `docs/MANUAL_TEST_RESULTS.md`, inspect first; update with Task 027 validation results.
- `e2e/maestro/`, inspect first; edit only if adding a small focused smoke check is practical and scoped.
- `tasks/027-validate-native-popup-template-sync.md`, only if recording task status is part of repo convention.
- `android/app/src/main/AndroidManifest.xml`, inspect only unless a blocking validation mismatch is discovered.
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect only unless a blocking validation mismatch is discovered.
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`, inspect only unless a blocking validation mismatch is discovered.
- `src/features/storage/`, inspect only to confirm storage contract and smoke behavior.

## Forbidden Files

- `ios/`
- `app.json` or `app.config.ts`
- `package.json` and package lockfiles
- React Native product UI files such as `App.tsx` and `src/features/templates/TemplatePicker.tsx`, unless only inspected.
- Android manifest/activity/storage implementation files, unless a blocking validation issue is found and explicitly approved before editing.
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/MANUAL_TEST_RESULTS.md`, and Task 026 before editing.
- This is primarily a validation/documentation task. Do not implement new product behavior.
- Expo Go is not valid for native popup validation; use an Android development build on an emulator or physical device.
- Preserve privacy: selected text must remain local unless the user explicitly copies, shares, or hands off the prompt.
- Native popup should remain Kotlin-first and must not load React Native for the selected-text flow.
- Treat source-app support as app-dependent. Prefer known working source apps from prior results, such as Chrome, Firefox, Samsung Internet, Brave, Edge, or a plain text editor.
- If direct selected-text source-app testing is unavailable, use the existing Maestro/direct `ACTION_PROCESS_TEXT` smoke as a partial validation and document the limitation clearly.
- For fallback validation, use a safe local method such as a fresh install before running the React Native storage smoke, clearing app data, or otherwise verifying the database-missing state. Do not delete unrelated user data on a real device without explicit user consent.
- Do not claim manual Android validation unless it was actually performed and the device/emulator details are recorded.

## Acceptance Criteria

- [ ] Package scripts were inspected before running commands.
- [ ] Android manifest routing was inspected and still shows `ACTION_PROCESS_TEXT` routed to `ProcessTextPopupActivity`.
- [ ] Native popup and shared-template storage code were inspected for Task 026 behavior.
- [ ] Automated checks relevant to the current implementation were run or explicitly skipped with a reason.
- [ ] Manual validation records whether shared SQLite templates render in the native popup.
- [ ] Manual validation records whether generated prompts from shared templates replace `{{selection}}` with selected text.
- [ ] Manual validation records whether disabled popup templates are hidden, or explains why this could not be tested yet.
- [ ] Manual validation records whether fallback hardcoded templates appear when shared storage is unavailable, or explains why this could not be tested yet.
- [ ] Manual validation records copy/share status for prompts generated from shared templates.
- [ ] Device/emulator, Android version/API, source app or direct-intent method, and build/install method are recorded when manual validation is performed.
- [ ] `docs/MANUAL_TEST_RESULTS.md` is updated with dated Task 027 results and known gaps.
- [ ] No product code, dependencies, backend, cloud, telemetry, model execution, auto-submit, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `cd android && ./gradlew :app:assembleDebug`
- If an emulator/device and installed development build are available: `npm run e2e:maestro`
- If manually installing/running on Android is needed and acceptable: `npm run android`

## Manual Test Checklist

- Record device/emulator model, Android version/API, and whether this is a dev build.
- Launch the React Native app and run/observe the existing storage smoke so default templates are seeded.
- From a supported source app or direct `ACTION_PROCESS_TEXT` test, open `Prompt Actions` with selected text.
- Confirm the native popup opens, not the React Native shell.
- Confirm template buttons reflect shared/app templates rather than only the old hardcoded three-template list.
- Select a shared template and confirm the generated prompt includes the selected text in place of `{{selection}}`.
- Confirm Copy copies the full generated prompt from a shared template.
- Confirm More apps/share receives the full generated prompt from a shared template.
- If feasible, disable or create a popup-disabled template through the current storage setup and confirm it does not appear in the native popup.
- If feasible and safe, test a database-missing/not-initialized state and confirm fallback templates appear without crashing.
- Confirm normal app icon launch still opens the React Native app.
- Confirm no auto-submit and no automatic network/model submission occur.

## Risks

- Source apps may not expose `ACTION_PROCESS_TEXT`, making source-app validation app-dependent.
- Fallback validation may require clearing app data, which can destroy local app state if done on a real device.
- The current app may not yet expose a product UI for disabling popup templates, making disabled-template validation difficult without a debug/storage setup.
- Maestro direct-intent validation can prove Activity behavior but not source-app context-menu exposure.
- Silent fallback behavior can hide SQLite path/schema problems unless the manual checks clearly distinguish shared templates from fallback templates.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

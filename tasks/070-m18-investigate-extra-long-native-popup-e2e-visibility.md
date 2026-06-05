# Task 070: Investigate Extra-Long Native Popup E2E Visibility

## Goal

Investigate the extra-long native popup Maestro failure from the final readiness pass and make the smallest scoped fix so the strongest practical E2E coverage honestly reflects long selected-text behavior.

## Context

This task follows Task 069, which recorded a final readiness pass. The documented M16 native popup smoke payload passed, but a more aggressive direct `ACTION_PROCESS_TEXT` payload failed in `e2e/maestro/native-popup-m16-polish.yaml` at the `Copy prompt` visibility assertion after template selection and a swipe.

The core product requirement remains unchanged: long selected text and generated prompts should not make the native popup unusable, and user-mediated `Copy prompt` / `Share` actions should remain reachable. The native popup remains Kotlin-first, local-first, and launched through `ACTION_PROCESS_TEXT`; the React Native app remains the management surface.

## Scope

### In Scope

- Reproduce or attempt to reproduce the extra-long direct `ACTION_PROCESS_TEXT` Maestro failure.
- Inspect the existing native popup Maestro flows and native popup layout code enough to classify the failure as:
  - product/layout issue,
  - E2E gesture/assertion fragility,
  - payload-specific stress limitation,
  - or environment/device flake.
- Make the smallest scoped fix if the cause is clear:
  - update/add a focused Maestro flow when the product behavior is acceptable but E2E coverage is too weak or fragile, and/or
  - make a minimal native popup layout fix if the action buttons are genuinely unreachable for extra-long selected text.
- If native popup code changes are needed, keep checked-in Android source and `plugins/android/` config-plugin templates aligned.
- Update E2E documentation only if the run command or coverage description changes.
- Preserve local-first privacy and user-mediated copy/share/AI handoff behavior.

### Out of Scope

- Broad native popup redesign.
- React Native management UI changes.
- Template storage, settings, history, AI target detection, AI handoff payload, clipboard payload, or share payload behavior changes.
- Source-app contextual-menu manual testing.
- Screenshot/demo updates.
- Release readiness rewrite beyond any narrow follow-up note if needed.
- Backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, accessibility automation, iOS behavior, secrets, or local environment changes.
- Dependency or script changes.

## Allowed Files

- `e2e/maestro/native-popup-m16-polish.yaml`.
- `e2e/maestro/process-text-long.yaml`.
- `e2e/maestro/native-popup-extra-long-actions.yaml`.
- `e2e/maestro/README.md`, only if E2E coverage or commands change.
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, only if a minimal native layout fix is required.
- `plugins/android/ProcessTextPopupActivity.kt`, only if the checked-in native Activity changes.
- `docs/RELEASE_READINESS.md`, only for a narrow follow-up note if the investigation changes the known-gap status.
- This task file, only for checklist corrections.

## Forbidden Files

- Other `android/` or `plugins/` files unless inspection proves they are the exact source of the issue and the task file is updated first.
- `ios/`.
- `src/`, `App.tsx`, and other React Native product implementation files.
- `package.json`, lockfiles, Gradle files, Expo config files, dependency files.
- `README.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/DEMO_NOTES.md`, `docs/MANUAL_TEST_RESULTS.md`, and `docs/adr/`.
- Backend, telemetry, analytics, OpenAI/model API, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/TECHNICAL_DESIGN.md`, `docs/RELEASE_READINESS.md`, `e2e/maestro/README.md`, existing native popup Maestro flows, `ProcessTextPopupActivity.kt`, and `package.json` before editing.
- Prefer E2E-backed validation because this is a native popup visibility failure that can be launched with direct `adb shell am start`.
- Start by rerunning the failing extra-long payload from Task 069 and comparing it with the documented M16 payload.
- If the issue is only Maestro gesture strength, prefer a focused E2E update such as an additional swipe/retry or a dedicated extra-long flow over product code changes.
- If the issue is genuine native layout reachability, keep the native fix minimal and mirror it into the plugin template.
- Do not tap `Copy prompt`, `Share`, or AI target buttons unless explicitly validating reachability; do not send selected text to third-party apps.
- Do not claim source-app manual testing.

## Acceptance Criteria

- [ ] The extra-long visibility failure is reproduced or an attempted reproduction is documented with exact commands and result.
- [ ] The investigation outcome is classified clearly as E2E fragility, product/layout issue, payload stress limitation, or environment flake.
- [ ] A focused E2E flow or assertion is added/updated if feasible so extra-long selected-text reachability is covered explicitly.
- [ ] If native Android code changes are made, the matching plugin template is updated and the Android debug build passes.
- [ ] The documented native popup smoke still passes with the standard M16 payload.
- [ ] The extra-long focused smoke passes, or any remaining failure is documented with a concrete reason and no false pass claim.
- [ ] No backend, telemetry, model/API execution, auto-submit, iOS, secret, dependency, or unrelated product changes are made.

## Commands To Run

- Inspect `package.json` first.
- Reproduce/compare direct native popup launches with `adb shell am start` and `npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml`.
- Run the focused extra-long native popup E2E flow added or updated by this task.
- `git diff --check`.
- If native Android code changes: `cd android && ./gradlew :app:assembleDebug`.
- If only E2E/docs change, TypeScript/lint/unit tests are not required unless product TypeScript files unexpectedly change.

## Manual Test Checklist

- No source-app manual selected-text testing is required for this task.
- If an emulator/device is used, record the device/emulator name and Android version in the final response.
- Verify by E2E that `Copy prompt` and `Share` are reachable after an extra-long direct `ACTION_PROCESS_TEXT` payload, without tapping handoff actions.

## Risks

- A too-weak Maestro gesture could hide a real layout bug; compare failure artifacts and native layout before classifying.
- A too-broad native layout fix could regress the polished popup design; keep any code change minimal.
- Long selected text must remain local and must not be sent to third-party apps during validation.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

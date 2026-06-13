# Task 045: Audit Native Popup Polish and Refactor Scope

## Goal

Create a focused audit that identifies safe native-popup refactor boundaries before Kotlin UI polish begins.

## Context

This task belongs to Milestone 11 from `docs/IMPLEMENTATION_PLAN.md`: setup, audit, and native-popup refactor safety. It follows `tasks/043-sync-post-mvp-docs-and-adr-statuses.md` and `tasks/044-run-post-mvp-baseline-validation.md`.

The native selected-text flow currently routes to `ProcessTextPopupActivity.kt`, with matching Expo config-plugin templates under `plugins/android/`. Before visual polish tasks edit the popup UI, the project needs a concise audit of current responsibilities, safe extraction points, stale spike-code disposition, reproducibility drift risk, and exact validation expectations.

Preserve:

- Android-first scope.
- Native Kotlin popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- SQLite as shared local storage.
- Local-first privacy guarantees.
- Existing native reproducibility path through checked-in Android files and `plugins/` templates.

## Scope

### In Scope

- Inspect native popup routing and responsibilities.
- Inspect `ProcessTextPopupActivity.kt` for refactor seams that preserve behavior.
- Inspect stale process-text spike code in `MainActivity.kt`, `ProcessTextHandoffModule.kt`, and `ProcessTextHandoffPackage.kt` and classify it as keep/remove/defer.
- Inspect native SQLite helper responsibilities and popup coupling.
- Inspect checked-in native source versus `plugins/android/` templates for drift risk.
- Add a concise audit document that will guide the next refactor task.
- Recommend allowed files and validation commands for the next small refactor.

### Out of Scope

- Product behavior changes.
- Kotlin implementation changes.
- React Native implementation changes.
- Config plugin implementation changes.
- Dependency changes.
- E2E flow changes.
- Manual Android testing unless actually performed.
- New ADRs unless the audit uncovers a durable architecture decision that cannot be covered by existing docs.
- Backend, cloud sync, telemetry, analytics, model API execution, auto-submit behavior, iOS, secrets, or local environment changes.

## Allowed Files

- `docs/NATIVE_POPUP_REFACTOR_AUDIT.md`.
- `tasks/045-m11-audit-native-popup-polish-and-refactor-scope.md`.

Inspect only unless a stale cross-reference must be corrected:

- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/NATIVE_POPUP_UX_SPEC.md`.
- `docs/RELEASE_READINESS.md`.
- `docs/MANUAL_TEST_RESULTS.md`.
- `docs/adr/*.md`.
- `android/app/src/main/AndroidManifest.xml`.
- `android/app/src/main/java/com/promptactions/app/*.kt`.
- `plugins/withPromptActionsAndroid.js`.
- `plugins/android/*.kt`.
- `package.json`.

## Forbidden Files

- Product implementation files under `android/`, `plugins/`, `src/`, `app/`, or `App.tsx` except inspection only.
- `e2e/`.
- `package.json` and lockfiles, except inspection only.
- Secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/NATIVE_POPUP_UX_SPEC.md`, relevant ADRs, `docs/RELEASE_READINESS.md`, and current native/plugin files before writing the audit.
- Keep the audit factual and based on current repository files.
- Do not claim manual selected-text validation unless it is actually run and recorded.
- Classify stale process-text spike code with enough detail for a future cleanup task, but do not remove it in this task.
- Identify small safe extraction/refactor candidates only. Avoid prescribing a broad rewrite.
- Include privacy checks: selected text must remain local until explicit Copy, Share, or AI handoff.
- Include reproducibility checks: native popup source changes must remain mirrored in `plugins/android/` templates unless a future task changes the config-plugin strategy.

## Acceptance Criteria

- [ ] A new `docs/NATIVE_POPUP_REFACTOR_AUDIT.md` file exists.
- [ ] The audit summarizes current native process-text routing and normal launcher routing.
- [ ] The audit lists current `ProcessTextPopupActivity.kt` responsibilities.
- [ ] The audit identifies small safe refactor seams for the next task.
- [ ] The audit classifies stale process-text spike code as keep/remove/defer with rationale.
- [ ] The audit checks native source/plugin template drift risk.
- [ ] The audit lists validation commands for the next refactor task.
- [ ] The audit includes privacy and out-of-scope guardrails.
- [ ] No product code, native implementation, plugin implementation, dependency, or E2E files are changed.

## Commands To Run

- `git diff --check`

## Manual Test Checklist

- No device/emulator manual testing is required for this audit task.
- If manual Android testing is actually performed, record the device/emulator, Android/API version, build type, source app, selected text, expected result, actual result, pass/fail, and notes in `docs/MANUAL_TEST_RESULTS.md`.
- If manual Android testing is not performed, explicitly state that selected-text runtime behavior was not manually revalidated in this task.

## Risks

- Over-broad refactor recommendations could make the next task too risky.
- Missing plugin-template drift risk could make future prebuild/regeneration unsafe.
- Removing stale process-text spike code without sufficient classification could break fallback/debug context.
- Overclaiming manual Android behavior would make polish planning unreliable.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

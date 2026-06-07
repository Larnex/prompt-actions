# Task 071: RN Redesign Audit and Navigation Decision

## Goal

Complete the RN-0 redesign baseline by documenting the current React Native management UI boundary, confirming the navigation/styling decisions for the first redesign slice, and leaving a clear implementation path for Task 072 without changing product code.

## Context

This task belongs to Milestone RN-0 from `docs/IMPLEMENTATION_PLAN.md`: baseline audit and redesign task setup. It follows the post-MVP/native-popup polish task set and prepares the React Native management UI redesign.

Existing artifacts to preserve and use:

- `docs/REACT_NATIVE_MANAGEMENT_UI_CLEANUP_AUDIT.md` documents current RN management cleanup findings.
- `docs/adr/2026-06-07-use-react-navigation-for-rn-management-ui.md` records the navigation decision.
- `docs/adr/2026-06-07-use-stylesheet-primitives-before-nativewind.md` records the styling decision.
- The native Kotlin popup remains the Android selected-text workflow.
- The React Native app remains the management surface for templates, history, settings, and any explicitly local draft/preview utility.

## Scope

### In Scope

- Inspect current React Native app structure, feature components, storage boundaries, and impacted Maestro flows enough to verify the RN-0 plan.
- Add a concise RN redesign audit/decision summary document that consolidates:
  - current RN surfaces and behavior to preserve
  - impacted Maestro flows/selectors
  - decision to use React Navigation for the redesign
  - decision to use React Native `StyleSheet` primitives before NativeWind
  - the first implementation slice for Task 072
- Update the two existing RN redesign ADR statuses from `Proposed` to `Accepted` if the inspection confirms they remain the intended decisions.
- Keep validation documentation honest and avoid claiming runtime/manual tests that were not run.

### Out of Scope

- Product implementation changes.
- React Navigation dependency installation or navigator setup.
- NativeWind, Tailwind, Reanimated, icon, list, or bottom-sheet dependency setup.
- Native Android/Kotlin, manifest, Gradle, config plugin, or app config changes.
- Storage schema or migration changes.
- E2E flow changes.
- README/demo-note rewrites.
- Backend, telemetry, analytics, cloud sync, model/API execution, direct AI automation, auto-submit behavior, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `tasks/071-rn-redesign-audit-and-navigation-decision.md`.
- `docs/RN_REDESIGN_AUDIT_AND_NAVIGATION_DECISION.md`.
- `docs/adr/2026-06-07-use-react-navigation-for-rn-management-ui.md`.
- `docs/adr/2026-06-07-use-stylesheet-primitives-before-nativewind.md`.

Inspect only:

- `AGENTS.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `docs/REACT_NATIVE_MANAGEMENT_UI_CLEANUP_AUDIT.md`.
- `App.tsx`.
- `src/features/**`.
- `e2e/maestro/**`.
- `package.json`.

## Forbidden Files

- Product implementation files under `App.tsx`, `src/`, `android/`, `plugins/`, `e2e/`, or app/package config, except inspection only.
- Dependency lockfiles.
- Native Android, secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Follow `AGENTS.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md` privacy/scope constraints.
- Treat the native Kotlin popup as the selected-text source of truth; do not route `ACTION_PROCESS_TEXT` through React Native navigation.
- Use the existing ADRs rather than creating new ADR files unless inspection proves a decision is missing.
- The safe first implementation slice should be app shell/design-system foundation, not a full screen redesign.
- If status is changed to `Accepted`, keep the ADR bodies factual and do not imply dependencies have already been installed.
- E2E is not required because this task changes documentation/decision artifacts only and no user-visible mobile behavior.

## Acceptance Criteria

- [ ] `docs/RN_REDESIGN_AUDIT_AND_NAVIGATION_DECISION.md` exists.
- [ ] The summary documents current React Native surfaces and behavior to preserve.
- [ ] The summary identifies impacted Maestro flows/selectors for the redesign.
- [ ] The summary confirms React Navigation as the selected navigation strategy or explains why the ADR was not accepted.
- [ ] The summary confirms `StyleSheet` primitives before NativeWind as the selected styling strategy or explains why the ADR was not accepted.
- [ ] The summary defines a small Task 072 implementation boundary.
- [ ] Existing RN redesign ADR statuses are updated to `Accepted` only if still supported by current repo evidence.
- [ ] No product code, native code, e2e flow, dependency, or storage schema files are changed.

## Commands To Run

- `git diff --check`

## Manual Test Checklist

- No device/emulator, Maestro, or React Native runtime testing is required for this documentation/decision task.
- If any runtime testing is actually performed, record command/device/emulator/build details and pass/fail notes.
- If runtime testing is not performed, explicitly state that no manual or e2e mobile behavior was revalidated.

## Risks

- Accepting a navigation decision without checking current app entry structure could create an oversized next task.
- Duplicating prior audit content could make future implementation guidance inconsistent; this task should consolidate and point to existing artifacts.
- Overstating RN history or native popup behavior could create product/documentation drift.
- Privacy risk if future tasks imply selected text is sent off-device automatically; keep local-first guardrails explicit.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

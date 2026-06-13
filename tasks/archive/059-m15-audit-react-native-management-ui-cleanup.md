# Task 059: Audit React Native Management UI Cleanup

## Goal

Create a focused audit that identifies safe React Native full-app cleanup boundaries so the app clearly reads as the management surface for templates, history, and settings rather than the primary selected-text workflow.

## Context

This task belongs to Milestone 15 from `docs/IMPLEMENTATION_PLAN.md`: React Native full-app cleanup for management role. It follows the Milestone 14 native popup storage/settings polish tasks through `tasks/058-m14-harden-native-popup-storage-fallbacks.md`.

The native Kotlin popup is now the selected-text flow. The React Native app remains the management surface for local templates, history, settings, and local prompt drafting. Before product UI cleanup begins, the project needs a concise audit of current React Native surfaces, stale selected-text/debug/spike wording or UI, safe cleanup seams, Maestro selector impact, and validation expectations.

Preserve:

- Android-first scope.
- Native Kotlin popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- Local-first SQLite storage.
- Existing template management functionality: create, edit, duplicate, delete, favorite, and enable in popup.
- Local-first privacy guarantees.

## Scope

### In Scope

- Inspect the React Native app shell and feature components that make up the full-app management UI.
- Identify stale selected-text/debug/spike UI, labels, helper text, or status messaging that should be removed, renamed, or clearly separated in future cleanup work.
- Identify safe, small cleanup seams for the next implementation task without changing product behavior in this audit.
- Inspect existing Maestro flows for likely selector or product-copy impact.
- Add a concise audit document that recommends allowed files, forbidden files, acceptance criteria, validation commands, and e2e/manual expectations for the next cleanup task.
- Include privacy and out-of-scope guardrails for selected text, generated prompts, history, copy/share, and AI handoff.

### Out of Scope

- React Native product implementation changes.
- Native Android/Kotlin changes.
- Config plugin changes.
- Storage schema or migration changes.
- Dependency changes.
- E2E flow changes.
- Documentation rewrites beyond the focused audit document.
- Manual Android or Maestro testing unless actually performed.
- Backend, cloud sync, telemetry, analytics, model/API execution, auto-submit behavior, iOS, secrets, or local environment changes.

## Allowed Files

- `docs/REACT_NATIVE_MANAGEMENT_UI_CLEANUP_AUDIT.md`.
- `tasks/059-m15-audit-react-native-management-ui-cleanup.md`, only if a checklist note needs correction.

Inspect only unless a stale cross-reference must be corrected:

- `App.tsx`.
- `src/features/templates/*.tsx`.
- `src/features/history/*.tsx`.
- `src/features/settings/*.tsx`.
- `src/features/templates/*.ts`.
- `src/features/history/*.ts`.
- `src/features/settings/*.ts`.
- `src/features/storage/*.ts`.
- `e2e/maestro/*.yaml`.
- `e2e/maestro/_shared/*.yaml`.
- `e2e/maestro/README.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`.
- `package.json`.

## Forbidden Files

- Product implementation files under `App.tsx`, `src/`, `android/`, `plugins/`, or `e2e/`, except inspection only.
- Native Android manifest, Kotlin, config-plugin, Gradle, app config, dependency, package manager, secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and relevant React Native UI/e2e files before writing the audit.
- Keep the audit factual and based on current repository files.
- Do not claim manual selected-text, app runtime, or Maestro validation unless it is actually run and recorded.
- Treat the native popup as the selected-text source of truth. React Native should be evaluated as a full-app management/local draft surface.
- Do not recommend removing local prompt drafting/copy/share/history behavior unless the audit clearly separates product management usefulness from stale selected-text debug/spike behavior.
- Identify likely Maestro impacts by selector/testID and flow name so future cleanup can update e2e only when selectors or product copy actually change.
- Include privacy checks: selected text and generated prompts must remain local unless the user explicitly copies, shares, saves to history, or hands off the prompt.
- Avoid broad redesign recommendations. The output should enable one small cleanup implementation task next.

## Acceptance Criteria

- [ ] A new `docs/REACT_NATIVE_MANAGEMENT_UI_CLEANUP_AUDIT.md` file exists.
- [ ] The audit summarizes current React Native full-app surfaces and their management role.
- [ ] The audit identifies stale selected-text/debug/spike wording or UI candidates, or states that none were found with rationale.
- [ ] The audit lists safe cleanup seams for the next task.
- [ ] The audit confirms template management capabilities that must be preserved.
- [ ] The audit identifies affected Maestro flows/selectors likely to need updates if copy/selectors change.
- [ ] The audit lists validation commands for the next cleanup task.
- [ ] The audit includes privacy and out-of-scope guardrails.
- [ ] No product code, native implementation, config plugin, dependency, storage schema, or E2E files are changed.

## Commands To Run

- `git diff --check`

## Manual Test Checklist

- No device/emulator or Maestro testing is required for this audit task.
- If manual React Native, Maestro, or Android selected-text testing is actually performed, record the command/device/emulator/build/source-app details and pass/fail notes.
- If runtime testing is not performed, explicitly state that React Native runtime behavior and selected-text behavior were not revalidated in this task.

## Risks

- Over-broad cleanup recommendations could accidentally remove useful local prompt drafting/history behavior.
- Missing Maestro selector impact could make the next UI cleanup task break e2e coverage.
- Confusing React Native local drafting with stale selected-text debug UI could regress the full-app management role.
- Privacy regression if future cleanup encourages automatic saving, sharing, handoff, backend calls, telemetry, or model/API execution; do not recommend those behaviors.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 068: Update README for Post-MVP Polished Flow

## Goal

Update `README.md` so it accurately presents the current post-MVP polished Android selected-text flow, native popup architecture, validation status, demo docs, and known limitations.

## Context

This task belongs to Milestone 18 from `docs/IMPLEMENTATION_PLAN.md`: Native popup manual validation and demo readiness. It follows Task 066, which recorded current direct `ACTION_PROCESS_TEXT`/Maestro validation, and Task 067, which added polished popup demo notes and screenshot references.

Preserve:

- Android-first MVP scope.
- Native Kotlin popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- Shared SQLite local-first storage.
- User-mediated copy/share/AI handoff only.
- Existing detailed docs as sources of truth; README should summarize and link, not duplicate every detail.

## Scope

### In Scope

- Update `README.md` to reflect the current polished post-MVP flow and documentation state.
- Align README current status and known limitations with `docs/TECHNICAL_DESIGN.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/DEMO_NOTES.md`, and `docs/RELEASE_READINESS.md`.
- Add or refine links to polished demo notes/screenshots and current validation records.
- Keep setup, validation, local-first privacy, and Android source-app limitation language accurate.
- Correct stale README statements if they conflict with current docs.

### Out of Scope

- Product implementation changes.
- Native Android/Kotlin, React Native UI, storage, settings, template CRUD, history, AI handoff, or E2E flow changes.
- Adding screenshots or demo assets.
- Rewriting detailed manual validation records, release readiness plans, technical design, PRD, ADRs, or demo notes.
- Dependency, script, Expo config, Gradle, or lockfile changes.
- Backend, cloud sync, telemetry, analytics, OpenAI/model API execution, auto-submit, accessibility automation, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `README.md`.
- This task file, only for checklist corrections.

## Forbidden Files

- `android/`.
- `plugins/`.
- `ios/`.
- `src/`, `App.tsx`, and other product implementation files.
- `e2e/maestro/`.
- `package.json`, lockfiles, Gradle files, Expo config files, dependency files.
- `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/DEMO_NOTES.md`, `docs/RELEASE_READINESS.md`, and `docs/adr/`.
- Backend, telemetry, analytics, OpenAI/model API, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/MANUAL_TEST_RESULTS.md`, `docs/DEMO_NOTES.md`, `docs/RELEASE_READINESS.md`, and `package.json` before editing.
- Use Task 066/Milestone 18 manual results and Task 067 demo notes as the source for README validation/demo claims.
- Keep README concise; link to detailed docs instead of copying long validation matrices.
- Do not claim source-app contextual-menu testing was rerun unless it was actually performed in this task.
- Preserve privacy language: selected text must not leave the device except through explicit user-triggered copy/share/handoff actions.
- Ensure known limitations do not include stale claims that current docs say are already implemented.
- If README mentions native Android reproducibility, reflect that the local config plugin exists while full regenerated-output release validation remains a gap.

## Acceptance Criteria

- [ ] README describes the polished selected-text flow with the native Kotlin popup, generated-prompt state, and user-mediated copy/share/AI handoff.
- [ ] README clearly distinguishes the native selected-text popup from the React Native management app.
- [ ] README local-first/privacy language remains accurate and does not imply backend/model/API execution or auto-submit.
- [ ] README links to `docs/DEMO_NOTES.md` for polished popup screenshots/demo notes and `docs/MANUAL_TEST_RESULTS.md` for current validation status.
- [ ] README current status and known limitations are aligned with current docs, including native AI target settings and config-plugin reproducibility status.
- [ ] README does not claim source-app/manual validation or screenshot capture beyond what existing docs record.
- [ ] No product implementation, native Android, dependency, E2E, backend, telemetry, model/API execution, auto-submit, iOS, or secret/local environment changes are made.

## Commands To Run

- Inspect `package.json` first.
- `git diff --check`
- If only README/task docs changed, no TypeScript, lint, unit, Gradle, or Maestro checks are required. If product code is unexpectedly changed, stop and run the relevant checks before proceeding.

## Manual Test Checklist

- No Android runtime manual testing is required for this documentation-only task.
- Verify by reading that README validation/demo claims point to existing docs and do not claim new manual testing.
- Verify by reading that known limitations are current and do not contradict `docs/TECHNICAL_DESIGN.md` or `docs/RELEASE_READINESS.md`.

## Risks

- README could overstate source-app support; keep app-dependent `ACTION_PROCESS_TEXT` caveats visible.
- README could imply AI-app automation or model API execution; keep user-mediated handoff language explicit.
- README could become stale by duplicating too much detail; prefer concise summaries with links to detailed docs.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

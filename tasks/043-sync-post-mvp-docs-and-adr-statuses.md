# Task 043: Sync Post-MVP Docs and ADR Statuses

## Goal

Make the documentation state trustworthy before native popup polish/refactor implementation starts.

## Context

The project has moved from MVP implementation into post-MVP native popup polish. The active plan is now `docs/IMPLEMENTATION_PLAN.md`, and the native popup UX target is documented in `docs/NATIVE_POPUP_UX_SPEC.md` with the saved design asset at `docs/assets/native-popup-template-picker-design.png`.

Some older docs and ADRs were written during the initial process-text spike and may still describe superseded or proposed decisions. Stale decision status must be corrected before Kotlin refactor or UI polish tasks begin.

Preserve:

- Android-first scope.
- Native Kotlin popup as the selected-text flow.
- React Native full app as the management/history/settings surface.
- SQLite as the shared local storage direction.
- Existing completed task cards as historical context.
- Local-first privacy constraints.

## Scope

### In Scope

- Review docs and ADRs for stale post-MVP status.
- Ensure completed/superseded decisions are represented accurately.
- Ensure task numbering for future polish tasks starts after existing task `042`.
- Ensure `docs/IMPLEMENTATION_PLAN.md` points to the correct next task order.
- Ensure storage docs do not conflict with the implemented SQLite direction.
- Ensure the native popup UX spec/design asset are referenced by the active plan.

### Out of Scope

- Product code changes.
- Native Android code changes.
- React Native code changes.
- Config plugin implementation changes.
- E2E flow changes.
- Manual Android testing.
- Backend, cloud, telemetry, analytics, model API, auto-submit, iOS, or dependency changes.

## Allowed Files

- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/PRD.md`.
- `docs/TECHNICAL_DESIGN.md`, only if status wording is stale.
- `docs/adr/*.md`.
- `tasks/043-sync-post-mvp-docs-and-adr-statuses.md`.

## Forbidden Files

- `android/`.
- `plugins/`.
- `src/`.
- `App.tsx`.
- `e2e/`.
- `package.json` and lockfiles, except inspection only.
- Secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, relevant ADRs, `README.md`, and the existing task list before editing.
- Do not mark a decision implemented unless repository files and technical design support that claim.
- Keep historical ADRs rather than deleting them.
- If a decision is superseded, name the superseding ADR/doc.
- Keep wording factual and avoid claiming manual validation unless it is recorded in `docs/MANUAL_TEST_RESULTS.md`.

## Acceptance Criteria

- [ ] MainActivity process-text ADR is marked superseded by the native popup decision.
- [ ] Native popup ADR status reflects the current accepted/implemented direction.
- [ ] SQLite storage ADR status reflects the current accepted/implemented direction.
- [ ] `docs/PRD.md` storage wording no longer conflicts with the implemented SQLite direction.
- [ ] `docs/IMPLEMENTATION_PLAN.md` starts future work with docs/status sync and baseline validation before Kotlin UI work.
- [ ] Future task numbering is clear and starts after existing `tasks/042-*`.
- [ ] The plan references the native popup UX spec/design asset as the visual target.
- [ ] No product code or native implementation files are changed.

## Commands To Run

- `git diff --check`

## Manual Test Checklist

- No device/emulator manual testing is required.
- Manually review changed docs for stale status claims, task numbering clarity, and overclaiming.

## Risks

- Overstating implementation status if docs are updated without checking repo state.
- Accidentally rewriting historical context instead of marking it superseded.
- Creating task-number ambiguity for future polish work.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

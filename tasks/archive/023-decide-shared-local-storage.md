# Task 023: Decide Shared Local Storage

## Goal

Document the shared local storage decision for templates, settings, AI handoff targets, and future prompt history before adding storage dependencies or implementation code.

## Context

Tasks 010–022 completed and refined the native Kotlin selected-text popup using hardcoded templates. The next milestone is shared template access so the native popup and React Native full app can use the same local template source.

This task depends on the native popup flow being proven enough to justify persistent shared storage. It should use the existing storage recommendation in `docs/TECHNICAL_DESIGN.md` and any ADR already present under `docs/adr/` as input. If a shared-storage ADR already exists, update or validate it instead of creating a duplicate.

## Scope

### In Scope

- Review current storage requirements for templates, settings, AI handoff targets, and history.
- Compare realistic local-first options:
  - SQLite / `expo-sqlite` plus native Android SQLite access.
  - SharedPreferences or DataStore with a React Native bridge.
  - MMKV or another shared key-value option.
- Decide one storage direction based on project constraints, not preference only.
- Create or update one ADR documenting the decision.
- Optionally add a concise factual note to `docs/TECHNICAL_DESIGN.md` if it still says the decision is pending.
- Keep the task documentation-only.

### Out of Scope

- Installing storage dependencies.
- Creating SQLite schemas, migrations, repositories, adapters, or native storage classes.
- Connecting native popup templates to storage.
- React Native template CRUD or settings UI.
- Prompt history implementation.
- Changing native popup behavior.
- Changing Android manifest/activity routing.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, auto-submit, accessibility automation, iOS behavior, broad Android permissions, or secret/local environment changes.

## Allowed Files

- `docs/adr/`, inspect first; create or update exactly one ADR for the storage decision.
- `docs/TECHNICAL_DESIGN.md`, inspect first; edit only if needed to replace pending-storage language with a concise ADR reference.
- `tasks/023-decide-shared-local-storage.md`, only if recording status notes is part of the repo convention.

## Forbidden Files

- `android/`
- `src/`
- `App.tsx`
- `ios/`
- `package.json`
- Package-manager lockfiles
- `app.json` or `app.config.ts`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md` before editing.
- Inspect existing `docs/adr/` files first. Do not create a duplicate ADR if a shared-storage ADR already exists.
- The decision must account for:
  - Native Kotlin popup reads without loading the React Native bridge.
  - React Native full app reads/writes for management UI.
  - Local-first privacy and offline behavior.
  - Template ordering, enabled-in-popup state, favorites, settings, AI targets, and future history.
  - Expo development-build Android constraints; Expo Go is not the validation runtime for native integration.
- Keep the ADR short and concrete.
- Do not modify product code.

## Acceptance Criteria

- [ ] Existing ADRs were inspected to avoid duplicate storage decisions.
- [ ] The ADR status is `Proposed`.
- [ ] The ADR explains why shared local storage requires a decision now.
- [ ] The ADR lists realistic options and tradeoffs.
- [ ] The ADR states one chosen storage direction.
- [ ] The ADR consequences include both positive and negative outcomes.
- [ ] The ADR validation section explains how native Kotlin and React Native access will be proven later.
- [ ] No product code or dependencies were changed.

## Commands To Run

- Inspect `package.json` first if you think a validation command is needed.
- For documentation-only changes, no npm checks are required unless repository tooling or the edit scope suggests otherwise.
- Run `git diff -- docs/adr docs/TECHNICAL_DESIGN.md tasks/023-decide-shared-local-storage.md` to review the documentation diff.

## Manual Test Checklist

- Confirm there is exactly one current ADR that represents the shared local storage decision.
- Confirm the ADR does not claim storage implementation has been completed.
- Confirm the ADR preserves local-first privacy and does not introduce backend/cloud assumptions.
- Native device/emulator testing is not required because this task is documentation-only.

## Risks

- Creating a duplicate ADR that conflicts with an existing storage decision.
- Choosing a storage option without considering native Kotlin access and React Native write access.
- Over-specifying schema or implementation details before the storage foundation task.
- Accidentally expanding scope into dependency installation or product code.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

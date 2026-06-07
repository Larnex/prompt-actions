---
description: Validate an implemented task card without broadening scope
argument-hint: "<task-file>"
---

---

Validate the implemented task card at `$1`.

## Purpose

This command validates and reviews an implementation. It does not plan new scope, implement unrelated fixes, stage, or commit.

## Preflight

- Read the full task file.
- Inspect `package.json` scripts.
- Check current git status.
- Inspect the current diff before running broad checks.
- Read related docs only when needed to evaluate acceptance criteria.

## Checks

Run the smallest relevant checks from the task and `package.json`:

- TypeScript changes: `npm run typecheck`.
- Lint-sensitive changes: `npm run lint`.
- Pure logic/test changes: `npm run test`.
- Native Android changes: `cd android && ./gradlew :app:assembleDebug` if available.
- User-visible mobile behavior: focused Maestro flow when feasible and an emulator/device is available.
- Visible UI changes: Android UI snapshot artifacts when an emulator/device is available.

## E2E Failure Protocol

After any E2E failure:

1. Read the Maestro failure artifact.
2. Inspect screenshot/window XML/hierarchy and recent logcat/React Native logs when available.
3. State whether the failure is product bug, test bug, selector bug, timing bug, or setup bug.
4. Only then edit product code or test code.
5. Never remove an assertion unless replacing it with an equivalent behavioral assertion.

Hard rules:

- Treat E2E tests as behavioral contracts, not editable scaffolding.
- After two failures in the same E2E flow, stop and diagnose from artifacts before editing again.
- Do not delete or weaken assertions.
- Do not add scrolls as blind control flow around failures.
- Do not use generic repeated testIDs for list rows when a specific row is needed.
- Prefer stable post-action states over `waitForAnimationToEnd` as proof of persistence/navigation.

## Review

Inspect:

- `git diff --stat`.
- `git diff`.
- Changed E2E files, if any, for weakened assertions or over-broad scenarios.
- Acceptance criteria coverage.
- Privacy and local-first behavior.
- Scope creep.

## Final Response

Return:

1. Checks run
2. Result
3. E2E/manual testing status
4. Acceptance criteria status
5. Diff review findings
6. Risks
7. Recommended next action

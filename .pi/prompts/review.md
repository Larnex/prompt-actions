---
description: Review the current working tree against task scope without editing
argument-hint: "[task-file]"
---

Review the current working tree.

Task file:
`$1`

## Procedure

1. Read `CONTEXT.md`, `docs/PRODUCT_SEED.md`, `AGENTS.md`, and `package.json`.
2. Read the task file if provided.
3. Run/inspect:
   - `git status --short --branch`
   - `git diff --stat`
   - `git diff`
4. Compare changes against task scope, product guardrails, validation status, and privacy/local-first constraints.
5. Do not modify files.

## Look for

- Bugs or type risks.
- Scope creep.
- Missing required checks.
- Privacy regressions.
- Native Android or storage contract mistakes.
- Weakened E2E assertions.
- Unrelated dirty files.

## Final response

Return:

1. Summary
2. Critical issues
3. Major issues
4. Minor issues
5. Scope creep
6. Missing tests/checks
7. Manual testing still needed
8. Accept/rework verdict

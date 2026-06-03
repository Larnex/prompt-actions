---
description: Review current working tree after implementation
argument-hint: "[task-file]"
---

Review the current working tree.

Task file:
$1

Rules:

- Do not modify files.
- Read the task file if provided.
- Run or inspect:
  - git status
  - git diff
  - git diff --stat
  - package scripts
- Compare changes against task scope.
- Look for bugs, scope creep, type risks, privacy issues, and missing validation.

Return:

1. Summary
2. Critical issues
3. Major issues
4. Minor issues
5. Scope creep
6. Missing tests/checks
7. Manual testing still needed
8. Accept/rework verdict

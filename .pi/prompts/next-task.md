---
description: Recommend the next implementation task from current repo state
argument-hint: "[current-task-file]"
---

Recommend the next task.

Current task:
$1

Rules:

- Inspect current git status.
- Read the current task file if provided.
- Read `docs/IMPLEMENTATION_PLAN.md`.
- Consider what was actually completed.
- Do not create the task file unless explicitly asked.
- Do not modify product code.

Return:

1. Current state
2. Completed milestone
3. Blockers
4. Best next task
5. Why this task is next
6. Suggested task title and filename

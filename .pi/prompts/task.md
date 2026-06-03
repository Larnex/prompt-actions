---
description: Implement a specific task file with scoped changes
argument-hint: "<task-file>"
---

Implement the task in `$1`.

Rules:

- Read the full task file first.
- Read related docs referenced by the task.
- Inspect existing files before editing.
- Keep changes scoped to the task.
- Do not add dependencies unless the task explicitly allows it.
- Run the smallest relevant checks.
- End with summary, changed files, checks run, and known gaps.

---
description: Compact current session/work state into a concise handoff note
argument-hint: "[task-file-or-topic]"
---

Create a concise handoff for:

`$1`

## Procedure

1. Read `CONTEXT.md` and `docs/PRODUCT_SEED.md`.
2. Inspect git status and recent changed files.
3. Read the task file if provided.
4. Read validation reports if present:
   - `.ai/reports/latest-validation.md`
   - `.ai/reports/latest-release-readiness.md`
5. Summarize only durable, actionable state. Do not include long logs unless a failure requires exact output.

## Include

- Current goal/task.
- Decisions made.
- Files changed or likely relevant.
- Checks run and results.
- E2E/manual Android status.
- Known gaps/blockers.
- Next recommended step.

## Rules

- Keep it compact.
- Do not invent validation status.
- Do not claim manual source-app testing unless recorded.
- Preserve privacy: do not include sensitive selected text or local secrets.

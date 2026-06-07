---
description: Plan one focused task card and stop before implementation
argument-hint: "<task-request> [source-plan-path]"
---

---

Plan one focused task card for `$1`.

Source plan:
`${2:-docs/IMPLEMENTATION_PLAN.md}`

## Purpose

This command creates a task card only. It must stop before product implementation.

Use this when the user gives a feature/request that still needs scoping. After the user accepts the task card, use `/implement-task <task-file>` or `/ship-task <task-file>`.

## Rules

- Read `AGENTS.md`.
- Read the source implementation plan.
- Read `docs/PRD.md` if product behavior is relevant.
- Read `docs/TECHNICAL_DESIGN.md` if architecture, storage, native Android, handoff, or package choices are relevant.
- Inspect existing `tasks/` files to avoid duplicate numbering or overlapping scope.
- Inspect enough repository structure to name realistic allowed files.
- Do not edit product code.
- Generate exactly one focused task card.
- Keep the task small enough for one implementation session.
- Do not create validation requirements that conflict with the allowed/forbidden file lists.
- Do not require E2E for small copy-only or purely visual-only changes unless behavior/risk justifies it.

## E2E Planning Guidance

When user-visible mobile behavior needs E2E coverage:

- Prefer one focused flow per behavior.
- Do not combine validation, create, edit, search, delete, and persistence checks into one long scenario unless the journey itself is the behavior under test.
- Require deterministic setup or a shared setup helper.
- Require specific selectors for dynamic rows; avoid generic repeated row IDs when the test needs a specific item.
- Prefer stable behavioral assertions over copy-heavy assertions.
- Require final assertions that prove the behavior persisted, not just that one title is visible.

## Final Response

Return:

1. Task card path
2. Scope summary
3. Validation strategy
4. E2E expectations, if any
5. Decisions or assumptions
6. Next step

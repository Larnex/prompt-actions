---
description: Generate one focused implementation task card from the implementation plan
argument-hint: "<task-id-or-milestone> [source-plan-path]"
---

---

Generate one task card for:

$1

Source plan:
${2:-docs/IMPLEMENTATION_PLAN.md}

Before writing:

- Read `AGENTS.md`.
- Read the source implementation plan.
- Read `docs/PRD.md` if relevant.
- Read `docs/TECHNICAL_DESIGN.md` if relevant.
- Inspect existing `tasks/` files to avoid duplicate numbering or overlapping scope.
- Do not edit product code.

Create a new task file under `tasks/`.

Use this filename format:

`tasks/<number>-<short-kebab-title>.md`

The task card must include:

# Task <number>: <title>

## Goal

One clear outcome.

## Context

Brief explanation of why this task exists and what previous task it depends on.

## Scope

### In Scope

Concrete items allowed in this task.

### Out of Scope

Things that must not be implemented in this task.

## Allowed Files

List likely files or directories the agent may modify.

Use "inspect first" if the exact structure is unknown.

## Forbidden Files

List files/directories that must not be touched unless the task explicitly requires it.

## Implementation Notes

Concrete technical guidance.

Include known constraints from PRD, technical design, and AGENTS.md.

## Acceptance Criteria

Use checkboxes.

Each criterion must be testable.

## Commands To Run

List expected validation commands.

If command names are unknown, tell the agent to inspect `package.json` first.

## Manual Test Checklist

Include human-verifiable checks.

For native/mobile tasks, include device/emulator checks.

## Risks

List task-specific risks.

## Final Response Required From Pi

Require this structure:

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

Rules:

- Generate exactly one task card.
- Keep the task small enough for one implementation session.
- Do not include unrelated future work.
- Do not implement the task.
- Do not create multiple task files unless explicitly requested.
- If the requested task is too broad, split it conceptually but only write the first task card.

---
description: Modify an existing implementation plan without creating a separate new plan
argument-hint: "<plan-path> <change-request> [constraints]"
---

Update the existing implementation plan instead of creating a separate new plan.

Plan to update:
$1

Requested change:
$2

Additional constraints:
${@:3}

Before editing:

- Read `AGENTS.md`.
- Read the existing implementation plan.
- Read `docs/PRD.md` if it exists.
- Read `docs/TECHNICAL_DESIGN.md` if it exists.
- Read related specs, UX docs, ADRs, and task files referenced by the plan.
- Inspect `tasks/` to identify actual task numbering and avoid plan/task-name drift.
- Do not edit product code.

Rules:

- Modify the existing plan in place; do not create a new implementation plan unless explicitly requested.
- Preserve existing product scope and architecture decisions unless the change request explicitly says otherwise.
- Prefer adding or adjusting focused milestones/tasks over broad rewrites.
- Resolve mismatches between recommended task names in the plan and actual task files in `tasks/`.
- Keep task ordering realistic and consistent with existing repository numbering.
- Do not add backend, telemetry, cloud sync, model/API execution, iOS, auto-submit behavior, secrets, or dependency changes unless explicitly requested.
- Keep privacy guardrails explicit when selected text, generated prompts, clipboard, sharing, storage, or AI handoff are involved.
- If implementation task cards are needed, create or update focused task files under `tasks/` only when necessary.

Expected output:

- Update the existing plan file.
- Add or update focused task files under `tasks/` only if needed.
- Include acceptance criteria and validation commands for new/updated tasks.
- End with:
  1. Plan changes
  2. Task files changed
  3. Scope preserved
  4. Open questions or risks

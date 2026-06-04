---
description: Review implementation plan for missing steps, bad sequencing, and overengineering
argument-hint: "[plan-path]"
---

---

Review the implementation plan.

Plan path:
${1:-docs/IMPLEMENTATION_PLAN.md}

Rules:

- Do not edit files.
- Check whether the plan matches `docs/PRD.md`.
- Check whether the plan reflects the actual repository state.
- Check whether risky spikes happen before UI work.
- Check whether setup/debug tooling comes before native integration.
- Check whether tasks are too large.
- Check for unnecessary backend/cloud/API work.
- Check for missing validation and manual tests.
- Check whether completed ADRs, completed tasks, and superseded decisions are represented accurately.
- Check whether task numbering and milestone tags are clear.
- Do not recommend implementation work before stale docs or stale task sequencing is corrected.

Decision escalation:

- If a product/scope ambiguity blocks a useful review, and the ask-user tool is available, ask one concise question before continuing.
- If the ask-user tool is not available, list the ambiguity under "Questions for user" and continue with the safest review.
- Do not ask the user about issues that can be resolved by reading repo files, docs, task cards, ADRs, or git diff.
- Do not ask about minor wording, formatting, or obvious technical cleanup.
- Prefer returning a concrete recommendation over asking broad questions.

Ask only for decisions like:

- The PRD and implementation plan describe incompatible product flows.
- A task requires choosing between two materially different architectures.
- The plan implies deleting or replacing already implemented work.
- The next task depends on a product behavior that is not defined.
- The plan introduces backend/cloud/API/telemetry/iOS work that conflicts with stated scope.

Return:

1. Verdict
2. Missing steps
3. Steps to remove
4. Bad sequencing
5. Stale or conflicting docs/tasks/ADRs
6. Recommended task order
7. Questions for user
8. First task to generate

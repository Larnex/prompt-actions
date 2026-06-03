---
description: Generate or update a scoped implementation plan from a PRD, spec, or product request
argument-hint: "<source-doc-or-request> [extra constraints]"
---

---

Generate or update `docs/IMPLEMENTATION_PLAN.md`.

Source:
$1

Extra constraints:
${@:2}

Before writing:

- Read the source document or request.
- Read `AGENTS.md`.
- Read `docs/PRD.md` if it exists.
- Read `docs/TECHNICAL_DESIGN.md` if it exists.
- Inspect the repository structure enough to avoid unrealistic tasks.
- Do not edit product code.

The implementation plan must include:

1. Objective
2. Assumptions
3. Non-goals
4. Technical risks
5. Milestones
6. Recommended task order
7. Validation strategy
8. Manual testing strategy
9. Stop conditions
10. Portfolio/documentation requirements

Rules:

- Start with setup/debug tooling if the project depends on native behavior, platform APIs, external services, or complex integration.
- Put risky technical spikes before UI polish.
- Keep milestones small enough to convert into task cards.
- Do not create backend/cloud/API work unless explicitly required.
- Do not include vague tasks like "polish app" without concrete acceptance criteria.
- Do not claim something is already implemented unless confirmed from the repository.
- Mark assumptions clearly.
- If existing docs conflict, note the conflict and choose the safest MVP interpretation.

Output:

- Create or update `docs/IMPLEMENTATION_PLAN.md`.
- End with a concise summary:

  1. Plan created/updated
  2. Key milestones
  3. First recommended task card
  4. Open questions or risks

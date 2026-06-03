---
description: Review implementation plan for missing steps, bad sequencing, and overengineering
argument-hint: "[plan-path]"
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

Return:

1. Verdict
2. Missing steps
3. Steps to remove
4. Bad sequencing
5. Recommended task order
6. First task to generate

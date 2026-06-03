---
description: Validate the current task implementation
argument-hint: "[area]"
---

Validate the current implementation.

Area:
$@

Steps:

- Inspect package scripts.
- Run the smallest relevant checks.
- For native Android changes, inspect Android manifest/activity files.
- Check whether task acceptance criteria are satisfied.
- Do not claim manual device testing unless actually performed.

Return:

1. Checks run
2. Result
3. Acceptance criteria status
4. Risks
5. Recommended next action

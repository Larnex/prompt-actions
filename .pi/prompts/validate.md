---
description: Validate the current task implementation
argument-hint: "[area]"
---

Validate the current implementation.

Area:
$@

Steps:

- Inspect package scripts.
- Inspect the current diff before running broad checks.
- Run the smallest relevant checks.
- For native Android changes, inspect Android manifest/activity files.
- Check whether task acceptance criteria are satisfied.
- Treat E2E tests as behavioral contracts, not editable scaffolding.
- After any E2E failure, read failure artifacts, inspect screenshot/window XML/hierarchy/logs when available, classify the failure as product bug, test bug, selector bug, timing bug, or setup bug, and only then edit product or test code.
- Never delete or weaken an E2E assertion unless replacing it with an equivalent behavioral assertion.
- After two failures in the same E2E flow, stop and diagnose from artifacts before editing again.
- Do not add scrolls as blind control flow around E2E failures.
- Do not claim manual device testing unless actually performed.

Return:

1. Checks run
2. Result
3. Acceptance criteria status
4. Risks
5. Recommended next action

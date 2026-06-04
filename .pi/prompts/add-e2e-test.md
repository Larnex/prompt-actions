---
description: Add scoped E2E coverage for a task
argument-hint: "<task-file>"
---

Add E2E coverage for `$1`.

Rules:

- Read `AGENTS.md`.
- Read the full task file first.
- Read related docs referenced by the task.
- Inspect existing E2E files before editing.
- Inspect package scripts.
- Keep changes scoped to the task.
- Prefer existing E2E infrastructure and patterns.
- Do not add dependencies unless the task explicitly allows it or there is no practical alternative; explain why first.
- Do not modify product code unless the E2E test reveals a real blocking bug; ask before fixing product code.
- Do not send selected text, generated prompts, or test data to third-party services.
- Do not claim manual device testing unless it was actually performed.

For Android native popup tasks:

- Prefer Maestro tests under `e2e/maestro/` if that is the existing pattern.
- Prefer direct `ACTION_PROCESS_TEXT` launch for popup behavior tests.
- Do not test source-app selected-text menu exposure unless the task explicitly requires it.
- Do not change Android manifest routing.
- Validate that handoff actions remain user-mediated; do not trigger third-party AI app submission.

For Task 022-style scrollable preview coverage, validate the strongest practical smoke behavior:

- Native popup opens with long selected text.
- Selected-text received state appears.
- Long selected text does not block template selection.
- Selecting a template shows generated prompt preview.
- Handoff actions such as `Copy prompt` and `More apps` remain reachable after long selected text.
- If the framework cannot reliably assert inner scroll offset, document that limitation.

Validation:

- Run the smallest relevant checks from `package.json`.
- If an emulator/device is available, run the relevant E2E command.
- If E2E cannot run, explain why.
- If native product code was touched, also run the smallest relevant Android build check.

Return:

1. Summary
2. Changed files
3. Checks run
4. E2E status
5. Acceptance criteria covered
6. Known gaps
7. Recommended next action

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
- Add at most one new E2E flow per task unless the task explicitly requires more.
- Keep each flow focused on one behavior; do not combine validation, create, edit, search, delete, and persistence into one fragile chain unless the journey itself is the behavior under test.
- Use deterministic setup or a shared setup helper.
- Do not use generic repeated testIDs for list rows when the flow needs to identify a specific item.
- Prefer stable behavioral assertions over copy-heavy assertions.
- Prefer asserting a stable post-action state over `waitForAnimationToEnd`.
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

## E2E Failure Protocol

After any E2E failure:

1. Read the Maestro failure artifact.
2. Inspect screenshot/window XML/hierarchy and recent logcat/React Native logs when available.
3. State whether the failure is product bug, test bug, selector bug, timing bug, or setup bug.
4. Only then edit product code or test code.
5. Never remove an assertion unless replacing it with an equivalent behavioral assertion.

Hard rules:

- Treat E2E tests as behavioral contracts, not editable scaffolding.
- Do not delete, weaken, or rewrite assertions just to make the flow pass.
- Do not add scrolls as blind control flow around failures.
- After two failures in the same E2E flow, stop and diagnose from artifacts before editing again.

Return:

1. Summary
2. Changed files
3. Checks run
4. E2E status
5. Acceptance criteria covered
6. Known gaps
7. Recommended next action

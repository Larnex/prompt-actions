---
description: Prepare an accepted task for shipping through scoped implementation, validation, review, staging, and optional commit
argument-hint: "<task-file> [--commit]"
---

---

Ship the accepted task card at `$1`.

Options:
`${@:2}`

## Purpose

This command is for a task card that already exists and has accepted scope. It is intentionally not a planning command.

Related split commands:

- Use `/plan-task "<request>"` to create one focused task card and stop.
- Use `/implement-task <task-file>` to implement an accepted task without staging or committing.
- Use `/validate-task <task-file>` to validate/review an implementation without broadening scope.
- Use `/ship-task <task-file>` when you want the combined accepted-task path: implementation, validation, review, intentional staging, and optional commit.
- Use `/auto-task "<request>"` when you want the full task-request path: generate one task card, get acceptance, implement, validate, stage, and optionally commit.

If `$1` is not an existing task file:

- Stop before editing code.
- Tell the user to run `/plan-task "<request>"` or `/task-card "<request>"` first.
- Do not generate a task card and implement it in the same run.

Commit behavior:

- By default, do **not** commit.
- Only commit if the arguments include `--commit`.
- Even with `--commit`, ask for explicit final approval before running `git commit`.

## Hard Limits

- Do not modify the task card after product implementation starts unless the user explicitly approves.
- Add at most one new E2E flow per task unless the task explicitly requires more.
- Do not delete, weaken, or rewrite E2E assertions unless you first prove the existing expectation is wrong.
- When replacing an E2E assertion, replace it with an equivalent or stronger behavioral assertion.
- Do not use generic repeated testIDs for list rows when a test needs to identify a specific row.
- After two failures in the same E2E flow, stop patching and diagnose from artifacts before editing again.
- Do not stage unless required checks are green, or skipped checks are explicitly documented with a concrete reason.
- Do not stage unrelated dirty files.

## Phase 0: Preflight

Before editing:

- Read `AGENTS.md`.
- Do not read `docs/AI_AUTOMATED_CODING_WORKFLOW_PLAN.md` by default; it is the implementation plan for this automation, not the operational workflow. Read it only when modifying the workflow itself.
- Read the full active task file.
- Inspect `package.json` scripts.
- Run `git status --short --branch`.
- If unrelated dirty files exist, stop and report them before editing.
- Read docs referenced by the task.
- Read `docs/PRD.md` if product behavior is unclear.
- Read `docs/TECHNICAL_DESIGN.md` before architecture, storage, native Android, handoff, or package-choice changes.
- Read relevant ADRs if the task touches architecture, native Android behavior, storage, handoff, or package choices.
- Inspect existing files before modifying them.
- Use relevant skills or MCP/docs lookup only when the task needs them; do not read every prompt, skill, setting, extension, or MCP file by default.

## Phase 1: Scope Check

Use the active task card as the source of truth.

Confirm:

- In-scope items.
- Out-of-scope items.
- Allowed files.
- Forbidden files.
- Acceptance criteria.
- Commands to run.
- E2E/manual testing expectations.
- Whether visible mobile behavior changed enough to require a focused E2E smoke flow or Android UI snapshot.

Rules:

- Do not broaden product scope.
- Do not add dependencies unless explicitly allowed by the task.
- Do not add backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, iOS behavior, secrets, or local environment changes unless explicitly required.
- Preserve local-first privacy.
- Ask the user only if blocked by a missing product/architecture decision.

## Phase 2: Implement

Follow the intent of `/implement-task`: implement the smallest scoped change that satisfies the accepted task, without planning new scope.

Rules:

- Use TypeScript for React Native code.
- Avoid `any` unless there is a clear reason.
- Keep diffs small and readable.
- Prefer documented APIs over guesses.
- Use MCP/docs/web lookup only when current Expo, React Native, Android, Kotlin, Gradle, intent, package visibility, share intent, third-party package behavior, or uncertain architecture strategy matters.
- Do not remove existing functionality to fix type errors unless the task explicitly allows it.
- When touching native Android files, keep changes isolated and document manifest/activity behavior.

## Phase 3: Validate

Follow the intent of `/validate-task`: validate and review the implementation without broadening scope. Run the smallest relevant checks from the task and `package.json`.

Default guidance:

- Most TypeScript/product tasks: `npm run validate`.
- Native/config/build-sensitive tasks: `npm run validate:all`.
- Native Android reproducibility tasks: `npm run validate:android:regeneration` when relevant.
- User-visible mobile behavior: run or add one focused E2E flow when feasible.
- Native selected-text popup behavior: choose the narrowest relevant `npm run e2e:native:*` command.
- React Native management behavior: `npm run e2e:rn:smoke` when relevant and Metro/dev build setup is available.
- User-visible UI changes with an available emulator/device: capture and inspect task-scoped Android UI snapshot artifacts.
- Always generate an AI-readable validation report before staging: `npm run validate:report -- --all`.
- For demo or release-candidate tasks, run `npm run release:readiness`; if device/emulator E2E is intentionally unavailable, run `npm run release:readiness -- --skip-e2e` and document the gap.

Visual QA commands for visible UI changes, using a short task ID such as `task-073`:

- Before: `npm run ui:snapshot:before -- <task-id>`
- After: `npm run ui:snapshot:after -- <task-id>`
- Compare: `npm run ui:compare -- --task <task-id>`

Release-readiness manual checklist that automation never proves by itself:

- source-app contextual menu exposure
- cold selected-text launch from a real source app
- already-running selected-text launch from a real source app
- copy payload contains the full generated prompt
- share payload contains the full generated prompt
- ChatGPT handoff payload, if ChatGPT is installed
- no backend/API/telemetry/model submission

### E2E Failure Protocol

After any E2E failure:

1. Read the Maestro failure artifact.
2. Inspect the screenshot, window XML/hierarchy, and relevant logcat/React Native logs when available.
3. State whether the failure is a product bug, test bug, selector bug, timing bug, or setup bug.
4. Only then edit product code or test code.
5. Never remove an assertion unless replacing it with an equivalent behavioral assertion.

Rules:

- Treat E2E tests as behavioral contracts, not editable scaffolding.
- Prefer fixing product code when the product violates the task behavior.
- Prefer fixing selectors/setup only when artifacts prove the behavior is correct and the test is not observing it reliably.
- Avoid scrolls as blind control flow; use them only when the behavior being tested requires scrollability or artifacts prove the target is simply offscreen.
- Do not claim checks passed unless they actually ran.
- Do not claim manual Android/emulator/device testing unless it was actually performed.
- If validation fails, fix the issue and return to Phase 2 or Phase 3 as appropriate.

## Phase 4: Review Working Tree

Before staging:

- Run `git status --short`.
- Inspect `git diff --stat`.
- Inspect `git diff`.
- Compare the diff against the active task scope, allowed files, forbidden files, and acceptance criteria.

Look for:

- Bugs.
- Type risks.
- Privacy regressions.
- Native Android mistakes.
- Scope creep.
- Missing required validation.
- Weakened or over-broad E2E changes.
- Overly broad abstractions.

Fix critical or major issues before continuing.

## Phase 5: Stage Intentionally

Stage only files that belong to the task.

Rules:

- Do not stage unrelated dirty files.
- Do not run destructive git commands.
- Do not run `git clean`, `git reset`, `git rebase`, or history-rewriting commands.
- If staging scope is ambiguous, stop and ask.

After staging:

- Run `git diff --cached --stat`.
- Run `git diff --cached`.
- Review staged changes for bugs, scope creep, privacy issues, forbidden files, missing validation, and weakened E2E assertions.

## Phase 6: Optional Commit

If `--commit` is not present:

- Stop after staged review.
- Report that changes are commit-ready but not committed.

If `--commit` is present:

- Propose a concise Conventional Commit message.
- Ask for explicit final approval before committing.
- Only after approval, run `git commit -m "<message>"`.
- Do not push.

## Final Response

Return:

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. UI snapshot validation status, when user-visible UI changed
6. Validation report paths
7. Release-readiness gate status, when run
8. Task card reused
9. Acceptance criteria status
10. Staging/commit status
11. Known gaps
12. Next recommended task

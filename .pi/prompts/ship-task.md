---
description: Generate a task card if needed, then complete it through validation, e2e-backed review, staged review, and optional commit
argument-hint: "<task-file-or-task-request> [--commit]"
---

---

Ship the task described by `$1`.

Options:
`${@:2}`

## Goal

If `$1` is an existing task card, implement it. If `$1` is not an existing task file, first generate exactly one focused task card, then implement that generated task card through validation, review, and a commit-ready staged state.

Use the project Pi setup as part of the workflow: prompt templates, skills, extensions, MCP servers, settings, and project context files should be inspected and applied when relevant instead of relying on this template alone.

Commit behavior:

- By default, do **not** commit.
- Only commit if the arguments include `--commit`.
- Even with `--commit`, ask for explicit final approval before running `git commit`.

## Phase -2: Pi Setup and Workflow Context

Before planning or implementing, understand the local Pi setup enough to use the right workflow helpers.

Inspect:

- `.pi/settings.json` for enabled prompt, skill, extension, session, compaction, and MCP behavior.
- `.pi/APPEND_SYSTEM.md` for project-specific assistant constraints.
- `.mcp.json` for available MCP documentation/research servers.
- `.pi/prompts/` to discover relevant prompt templates, especially `repo-audit`, `implementation-plan`, `review-plan`, `task-card`, `task`, `validate`, `ui-debug`, `review-diff`, `review-staged`, `add-e2e-test`, `doc-sync`, `adr`, and `next-task`.
- `.pi/skills/` and available package skills to discover relevant procedural guidance.
- `.pi/extensions/` and configured extension locations if present, so extension-provided commands/tools/safety behavior are considered.

Apply relevant helpers:

- Use the intent of `/repo-audit` before planning if repository state is unclear.
- Use the intent of `/implementation-plan` or `/review-plan` when the request requires plan changes.
- Use the intent of `/task-card` when generating a task card.
- Use the intent of `/task` when implementing an existing/generated task card.
- Use the intent of `/validate`, the `task-validation` skill, and `/review-diff` after implementation.
- Use the intent of `/ui-debug` when the task changes React Native UI, native Android popup UI, visual layout, accessibility labels, `testID`s, touch targets, or other user-visible mobile surfaces.
- Use the intent of `/add-e2e-test` whenever acceptance/manual behavior can be converted into an automated e2e check, including native Android modules, native Activities, dialog/window popups, and other non-React-Native surfaces that can be launched or asserted with Maestro plus `adb` setup. Treat this as a required workflow step, not an optional enhancement, when the task changes user-visible mobile behavior.
- Use the intent of `/adr` when a non-trivial technical/product architecture decision is needed.
- Use the intent of `/spike` when strategy is uncertain and can be proven with a small investigation before implementation.
- Use the intent of `/doc-sync` after implementation when docs should reflect changed architecture, tooling, storage, native behavior, or workflow.
- Use the intent of `/review-staged` before any optional commit.
- Use relevant domain skills, for example `android-process-text` for Android selected-text work and `react-native-architecture` for React Native architecture/storage/state work.
- Use MCP/docs/web lookup when current external API behavior matters.
- If an ADR-level decision is needed and the strategy is uncertain, use web search / documentation research first, then write the ADR from evidence instead of guessing.

## Phase -1: Resolve or Generate Task Card

Determine whether `$1` is an existing task file.

If `$1` is an existing task file:

- Use that file as the active task card.

If `$1` is missing, not a file path, or describes a task/request instead of a task card:

- Do not edit product code yet.
- Complete Phase -2 first.
- Read `AGENTS.md`.
- Read `docs/IMPLEMENTATION_PLAN.md`.
- Read `docs/PRD.md` if relevant.
- Read `docs/TECHNICAL_DESIGN.md` if relevant.
- Inspect existing `tasks/` files to avoid duplicate numbering or overlapping scope.
- Inspect enough repository structure to name realistic allowed files.
- Use current docs/MCP/web only if the task depends on current external API, platform, Expo, React Native, Android, Kotlin, Gradle, intent, package visibility, share intent, third-party package behavior, or an ADR-level strategy choice.
- If the request needs a strategy decision before a task can be scoped, first do a small spike/research pass, then create an ADR if the decision is non-trivial and durable.
- Ask the user only if a missing product, UX, privacy, or architecture decision would materially affect the task scope and cannot be safely inferred.
- Generate exactly one focused task card under `tasks/` using the existing task-card format and the next appropriate task number.
- Keep the generated task small enough for one implementation session.
- Prefer e2e-backed validation over unstructured manual checks. When a user-visible/mobile behavior needs manual validation and existing e2e tooling can cover it, include an e2e command and require adding/updating a focused e2e flow instead of leaving it only in the manual checklist.
- Treat native Android implementations as e2e-feasible when they can be started through documented Android intents, explicit Activity launches, app links, dev-client links, or `adb shell am start`, even if the behavior is implemented outside React Native.
- For native popup/window/dialog tasks, include a focused Maestro smoke flow when feasible: use `adb` setup to launch the native surface, assert visible native text/actions, tap the relevant native row/button, and verify the next state. Keep true third-party source-app selected-text menu exposure as manual-only when Maestro cannot reliably automate it.
- If an otherwise feasible e2e flow would require files that the draft task card lists as forbidden, revise the task card before product implementation so the focused e2e flow is explicitly allowed, or stop and ask if expanding the task would materially change scope. Do not generate a task card that forbids e2e files while requiring manual validation for automatable user-visible behavior.
- Keep manual checklist items only for behavior that cannot reasonably be automated in this task, and state that manual claims require actual device/emulator execution.
- After writing the task card, treat that new file as the active task file for the remaining phases.

## Phase 0: Preflight

Before editing:

- Complete Phase -2 first if not already completed.
- Read `AGENTS.md`.
- Read the full active task file.
- Inspect `package.json` scripts.
- Run `git status --short --branch`.
- If there are existing modified/untracked files, determine whether they belong to this task.
- If unrelated dirty files exist, stop and report them before editing.
- Read docs referenced by the task.
- Read `docs/PRD.md` if product behavior is unclear.
- Read `docs/TECHNICAL_DESIGN.md` before architecture, storage, native Android, handoff, or package-choice changes.
- Read relevant ADRs if the task touches architecture, native Android behavior, storage, handoff, or package choices.
- Inspect existing files before modifying them.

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
- Whether any manual checklist item is realistically automatable through existing e2e tooling, including Maestro flows for native Android Activities/popups launched by `adb`.
- Whether allowed/forbidden files permit the focused e2e changes needed for feasible automated validation.
- Whether the task changes user-visible mobile/native behavior enough that a focused e2e smoke flow is needed even if the task card did not mention one.
- Whether the task changes visible UI enough that Android UI snapshots should be captured with `./scripts/ai-ui-snapshot.sh .ai/ui/latest` when an emulator/device is available.

Rules:

- Do not broaden product scope.
- Focused e2e coverage for in-scope user-visible behavior is validation scope, not product scope creep.
- If the task changes user-visible mobile/native behavior and e2e coverage is feasible, add or update the focused e2e flow unless the user explicitly approves skipping it.
- If an existing task forbids e2e files despite feasible e2e validation, pause before product implementation and resolve the conflict by either editing the task card to allow the specific e2e files or asking the user for approval to skip/expand validation. Do not silently choose code-inspection-only validation.
- Do not add dependencies unless explicitly allowed by the task.
- Do not add backend, telemetry, cloud sync, OpenAI/model API execution, auto-submit behavior, iOS behavior, secrets, or local environment changes unless explicitly required.
- Preserve local-first privacy.
- Ask the user only if blocked by a missing product/architecture decision.
- Otherwise make the safest local-first MVP assumption and document it.

## Phase 2: Implement

Implement the smallest scoped change that satisfies the task.

Workflow is iterative: if implementation reveals a flawed task scope, missing decision, failed strategy, or required ADR/spike, stop product edits, go back to the appropriate earlier phase, document the finding, and then resume from the corrected active task/decision.

Rules:

- Use TypeScript for React Native code.
- Avoid `any` unless there is a clear reason.
- Keep diffs small and readable.
- Prefer documented APIs over guesses.
- Use MCP/docs/web lookup when the task depends on current Expo, React Native, Android, Kotlin, Gradle, intent, package visibility, share intent, third-party package behavior, or uncertain architecture strategy.
- If an ADR is needed and AI is unsure about the strategy, use web search/documentation research before deciding; do not invent the decision from preference alone.
- Do not remove existing functionality to fix type errors unless the task explicitly allows it.
- When touching native Android files, keep changes isolated and document manifest/activity behavior.

## Phase 3: Validate

Run the smallest relevant checks from the task and `package.json`. Use the `task-validation` skill and the intent of `/validate`.

Default guidance:

- TypeScript changes: `npm run typecheck`.
- Lint-sensitive changes: `npm run lint`.
- Pure logic/test changes: `npm run test`.
- Native Android changes: `cd android && ./gradlew :app:assembleDebug` if available.
- Maestro/mobile smoke tests when user-visible mobile behavior is affected and an emulator/device is available.
- Native Android module/Activity/popup smoke tests when feasible, using existing e2e tooling plus `adb shell am start` or other documented local setup to launch the native surface directly.
- If the task changes user-visible mobile/native behavior and an e2e check can reasonably assert the changed behavior, add or update a focused e2e flow before staging.
- If the task has manual checklist items that can reasonably be covered by e2e, add or update a focused e2e flow and run it instead of relying on manual-only validation.
- If an emulator/device is available, install/launch as needed and run the focused e2e flow; do not stop at static/build checks for feasible e2e-covered behavior.
- For user-visible UI changes, and when an Android emulator/device is available, run `./scripts/ai-ui-snapshot.sh .ai/ui/latest`, inspect `screen.png`, `window.xml`, and `logcat.txt`, patch important visible issues if needed, reload the app, and capture again before final validation.
- If an emulator/device is unavailable, still add or update the focused e2e flow when feasible, run static/build checks, and clearly report that e2e and/or UI snapshot validation was not executed because no device/emulator was available.

Rules:

- Do not claim checks passed unless they actually ran.
- Treat manual Android checks as e2e-first: prefer `npm run e2e:*`, `npm run e2e -- <flow-file>`, or focused Maestro flows for manual acceptance behavior, including native Kotlin popup/window behavior when it can be launched with `adb`.
- Do not claim manual Android/emulator/device testing unless it was actually performed; if an e2e flow was run, report the exact command and device/emulator context when available.
- If a check cannot run, explain why.
- If validation fails, fix the issue and return to Phase 2 or Phase 3 as appropriate; do not continue to staging with known failing required checks unless explicitly approved and documented.
- If validation exposes missing e2e coverage for user-visible behavior, including native module/Activity/popup behavior, return to Phase 2 and add/update the focused e2e flow when feasible.
- Do not proceed to staging with only manual-not-performed status for feasible e2e-covered behavior unless the task-card conflict was explicitly resolved before implementation or the user approved skipping e2e for this task.
- Do not use task-card forbidden-file language as a reason to skip feasible e2e validation silently; resolve the conflict first.

## Phase 4: Review Working Tree

Use the intent of `/review-diff` before staging.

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
- Missing validation, especially missing feasible e2e coverage for user-visible React Native or native Android behavior. If feasible e2e was skipped because of task-card file restrictions, this is a major review issue unless the conflict was explicitly resolved before implementation.
- Overly broad abstractions.

Fix critical or major issues before continuing.

If review finds scope creep, missing task scope, a strategy problem, or a needed ADR/doc update, return to the appropriate earlier phase (`Phase -1`, `Phase 1`, `Phase 2`, or `Phase 3`) before staging.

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
- Use the intent of `/review-staged`.
- Review staged changes for bugs, scope creep, privacy issues, forbidden files, and missing validation, especially skipped feasible e2e coverage for user-visible React Native or native Android behavior. Treat unexplained missing feasible e2e coverage as a blocker to commit-ready status.

If staged review finds issues, unstage only as needed, return to the appropriate earlier phase, fix, revalidate, restage, and review staged changes again.

## Phase 6: Optional Commit

If `--commit` is not present:

- Stop after staged review.
- Report that changes are commit-ready but not committed.

If `--commit` is present:

- Propose a concise Conventional Commit message.
- Ask for explicit final approval before committing.
- Only after approval, run `git commit -m "<message>"`.
- Do not push.

Suggested commit format:

- `feat(<area>): <summary>`
- `fix(<area>): <summary>`
- `test(<area>): <summary>`
- `docs(<area>): <summary>`
- `chore(<area>): <summary>`

## Final Response

Return:

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Pi prompts/skills/extensions used
6. UI snapshot validation status, when user-visible UI changed
7. Task card generated or reused
8. Acceptance criteria status
9. Staging/commit status
10. Known gaps
11. Next recommended task

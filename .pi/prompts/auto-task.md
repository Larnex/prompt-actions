---
description: Generate one task card, get acceptance, implement, validate, stage intentionally, and optionally commit
argument-hint: "<task-request> [--source-plan <path>] [--commit] [--release-readiness]"
---

---

Run the automated task-to-commit workflow for:

`$1`

Options:
`${@:2}`

Source plan:
- Default: `docs/IMPLEMENTATION_PLAN.md`
- Override only when options include `--source-plan <path>`.
- Do not treat `--commit` or `--release-readiness` as a source-plan path.

## Purpose

This command is the full AI-assisted path from task request to commit-ready changes:

1. Generate one focused task card.
2. Stop for explicit task acceptance.
3. Implement only the accepted task.
4. Validate with canonical scripts, focused E2E, visual QA, and reports as relevant.
5. Review and stage only scoped files.
6. Optionally commit after explicit final approval.

This command is for automation discipline, not broader product planning. It must preserve the Android-first, local-first, privacy-preserving MVP scope.

## Commit Behavior

- By default, do **not** commit.
- Only prepare a commit if options include `--commit`.
- Even with `--commit`, ask for explicit final approval before running `git commit`.
- Never push.

## Phase 0: Preflight

Before writing a task card or editing code:

- Read `AGENTS.md`.
- Do not read `docs/AI_AUTOMATED_CODING_WORKFLOW_PLAN.md` by default; it is the implementation plan for this automation, not the operational workflow. Read it only when modifying the workflow itself.
- Inspect `package.json` scripts.
- Run `git status --short --branch`.
- If unrelated dirty files exist, stop and report them before editing.
- Read `docs/IMPLEMENTATION_PLAN.md`, unless `--source-plan <path>` specifies a different source plan.
- Read `docs/PRD.md` if product behavior is relevant or unclear.
- Read `docs/TECHNICAL_DESIGN.md` before architecture, storage, native Android, handoff, or package-choice changes.
- Read relevant ADRs if native Android, storage, handoff, package choices, or architecture are touched.
- Inspect existing `tasks/` files to avoid duplicate numbering and overlapping scope.
- Inspect enough repository structure to name realistic allowed files.

## Phase 1: Generate One Task Card

Create exactly one focused task card under `tasks/`.

Rules:

- Keep the task small enough for one implementation session.
- Do not edit product code during task-card generation.
- Include clear in-scope/out-of-scope sections, allowed files, forbidden files, implementation notes, acceptance criteria, commands to run, manual test checklist, risks, and final response requirements.
- Add at most one new E2E flow unless the task explicitly requires more.
- Do not require E2E for small copy-only or purely visual-only changes unless behavior/risk justifies it.
- Include visual QA expectations when user-visible UI changes are likely.
- Include privacy/local-first constraints when selected text, clipboard, share intents, AI handoff, storage, or history are touched.

## Phase 2: Acceptance Handshake

After writing the task card:

- Summarize the task path, scope, validation plan, E2E expectations, and risks.
- Ask the user to accept or revise the task before implementation; use the ask-user tool if available.
- Do not implement until the task is explicitly accepted.
- If the user requests revisions, update only the task card and ask again.

## Phase 3: Implement Accepted Task

After acceptance, follow the accepted task card as the source of truth.

Rules:

- Do not modify the task card after product implementation starts unless the user explicitly approves.
- Keep diffs scoped to allowed files and stated intent.
- Use TypeScript for React Native code.
- Avoid `any` unless there is a clear reason.
- Prefer documented APIs over guesses.
- Use MCP/docs/web lookup when current Expo, React Native, Android, Kotlin, Gradle, intent, package visibility, share intent, third-party package behavior, or uncertain architecture strategy matters.
- Do not add dependencies unless explicitly allowed.
- Do not add backend, telemetry, cloud sync, OpenAI/model API execution, direct AI-app automation, auto-submit behavior, iOS behavior, secrets, or local environment changes unless explicitly required.
- Preserve local-first privacy.

## Phase 4: Visual QA Before/After, When Relevant

If the accepted task changes visible UI and an Android device/emulator is available:

- Capture before artifacts before editing or before the relevant UI patch when feasible:
  - `npm run ui:snapshot:before -- <task-id>`
- Capture after artifacts after implementation:
  - `npm run ui:snapshot:after -- <task-id>`
- Compare artifacts:
  - `npm run ui:compare -- --task <task-id>`

Rules:

- UI snapshots are local visual QA artifacts only.
- Do not claim real source-app manual Android validation from screenshots or hierarchy dumps.
- If no device/emulator is available, document that visual QA artifacts were skipped.

## Phase 5: Validate

Run the smallest relevant checks first, then produce canonical reports.

Default checks:

- Most TypeScript/product tasks: `npm run validate`.
- Native/config/build-sensitive tasks: `npm run validate:all`.
- Native Android reproducibility tasks: `npm run validate:android:regeneration` when relevant.
- User-visible mobile behavior: run one focused Maestro smoke flow when feasible.
- Native selected-text popup behavior: choose the narrowest relevant `npm run e2e:native:*` command.
- React Native management behavior: `npm run e2e:rn:smoke` when relevant and Metro/dev build setup is available.

Always generate an AI-readable report before staging:

- `npm run validate:report -- --all`

For demo or release-candidate tasks, or when options include `--release-readiness`, run:

- `npm run release:readiness`

If device/emulator E2E is intentionally unavailable but an honest gate report is still useful:

- `npm run release:readiness -- --skip-e2e`

### E2E Failure Protocol

After any E2E failure:

1. Read the Maestro failure artifact.
2. Inspect screenshot, hierarchy/window XML, and relevant logcat/React Native logs when available.
3. Classify the failure as product bug, test bug, selector bug, timing bug, or setup bug.
4. Only then edit product code or test code.
5. Never delete or weaken an assertion unless replacing it with an equivalent or stronger behavioral assertion.
6. After two failures in the same E2E flow, stop patching and diagnose from artifacts before editing again.

## Phase 6: Review Working Tree

Before staging:

- Run `git status --short`.
- Inspect `git diff --stat`.
- Inspect `git diff`.
- Compare the diff against the task scope, allowed files, forbidden files, acceptance criteria, privacy constraints, and validation results.

Fix critical or major issues before continuing.

## Phase 7: Stage Intentionally

Stage only files that belong to the accepted task.

Rules:

- Do not stage unrelated dirty files.
- Do not run destructive git commands.
- Do not run `git clean`, `git reset`, `git rebase`, or history-rewriting commands.
- If staging scope is ambiguous, stop and ask.

After staging:

- Run `git diff --cached --stat`.
- Run `git diff --cached`.
- Review staged changes for bugs, scope creep, privacy issues, forbidden files, missing validation, and weakened E2E assertions.

## Phase 8: Optional Commit

If `--commit` is not present:

- Stop after staged review.
- Report that changes are commit-ready but not committed.

If `--commit` is present:

- Propose a concise Conventional Commit message.
- Include task ID/path and key checks in the commit body when useful.
- Ask for explicit final approval before committing.
- Only after approval, run `git commit -m "<message>"` or an equivalent multi-line commit command.
- Do not push.

## Final Response

Return:

1. Task card created
2. Summary
3. Changed files
4. Commands run
5. E2E/manual testing status
6. UI snapshot validation status, when visible UI changed
7. Validation report paths
8. Release-readiness gate status, when run
9. Acceptance criteria status
10. Staging/commit status
11. Known gaps
12. Next recommended task

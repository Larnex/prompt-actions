---
description: Generate one focused implementation task card from the implementation plan
argument-hint: "<task-id-or-milestone> [source-plan-path]"
---

---

Generate one task card for:

$1

Source plan:
${2:-docs/IMPLEMENTATION_PLAN.md}

Before writing:

- Read `AGENTS.md`.
- Read the source implementation plan.
- Read `docs/PRD.md` if relevant.
- Read `docs/TECHNICAL_DESIGN.md` if relevant.
- Read related ADRs if the task touches architecture, native Android behavior, storage, handoff, or package choices.
- Inspect existing `tasks/` files to avoid duplicate numbering or overlapping scope.
- Inspect the relevant repository structure enough to name realistic allowed files.
- Do not edit product code.

## Clarification and Research Rules

Before creating the task card, decide whether clarification or research is needed.

Use an ask-user tool, if available, only when:

- The task requires a product, UX, or architecture decision that is not answered by `AGENTS.md`, PRD, technical design, ADRs, or the implementation plan.
- Multiple valid implementation paths exist and choosing one would materially affect scope, architecture, privacy, or user experience.
- The requested task is too broad and the correct split is ambiguous.
- A missing decision would cause the implementation agent to guess.

Do not ask the user when:

- Existing docs already answer the question.
- The safest MVP interpretation is clear.
- The uncertainty can be handled by writing the task as a spike.
- The uncertainty is a low-level implementation detail that the implementing agent can inspect in code.

Use web/docs/MCP lookup, if available, only when:

- The task depends on current external API behavior, package setup, platform behavior, or library docs.
- The task touches Expo, React Native, Android manifest/activity behavior, Gradle, Kotlin APIs, Android intents, package visibility, app handoff, or third-party packages.
- The implementation notes would otherwise rely on outdated or guessed documentation.

Do not use web/docs search for purely repo-local work such as:

- Refactoring existing local code.
- Updating task numbering.
- Adding local TypeScript types.
- Writing tests for existing pure functions.
- Editing docs based only on already-existing project decisions.

If research is used:

- Summarize only the relevant findings in the task card.
- Mention the source names or documentation areas.
- Do not overload the task card with long copied documentation.

If a key product or architecture question remains unresolved after inspection/research:

- Do not invent the decision.
- Either ask the user using the ask-user tool, or write the task as a spike whose goal is to answer that question.

Create a new task file under `tasks/`.

Use this filename format:

`tasks/<number>-m<milestone-number>-<short-kebab-title>.md`

Examples:

`tasks/010-m3-add-process-text-popup-activity-shell.md`

`tasks/021-m4-decide-shared-local-storage.md`

The task number represents execution order.
The milestone tag represents the implementation-plan milestone.
Do not assume task number and milestone number are the same.

The task card must include:

# Task <number>: <title>

## Goal

One clear outcome.

## Context

Brief explanation of:

- why this task exists
- which milestone it belongs to
- what previous task it depends on
- what existing code/docs must be preserved

## Scope

### In Scope

Concrete items allowed in this task.

### Out of Scope

Things that must not be implemented in this task.

## Allowed Files

List likely files or directories the agent may modify.

Use "inspect first" if the exact structure is unknown.

## Forbidden Files

List files/directories that must not be touched unless the task explicitly requires it.

## Implementation Notes

Concrete technical guidance.

Include:

- constraints from PRD
- constraints from technical design
- constraints from ADRs
- constraints from `AGENTS.md`
- any relevant current-docs/research findings, if research was needed

Do not include unrelated future work.

## Acceptance Criteria

Use checkboxes.

Each criterion must be testable.

## Commands To Run

List expected validation commands.

If command names are unknown, tell the agent to inspect `package.json` first.

For native Android tasks, include a Gradle/build command if available.

## Manual Test Checklist

Include human-verifiable checks.

For native/mobile tasks, include emulator/device checks.

For selected-text tasks, include:

- normal launcher behavior
- selected-text entry behavior
- cold start behavior
- already-running app behavior if relevant
- failure/fallback behavior

## Risks

List task-specific risks.

Include privacy risks when selected text, clipboard, share intents, AI handoff, storage, or history are touched.

## Final Response Required From Pi

Require this structure:

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

E2E planning rules:

- Add at most one new E2E flow per task unless the task explicitly requires more.
- Do not require E2E for every small visual or copy-only change; require it when behavior or regression risk justifies it.
- Split long scenarios into focused flows. Do not combine validation, create, edit, search, delete, and persistence into one chain unless the full journey is the behavior under test.
- Require deterministic setup or a shared setup helper for flows that depend on data.
- Require specific selectors for dynamic rows; avoid generic repeated row IDs when a test needs a specific item.
- Prefer stable behavioral assertions over copy-heavy assertions.
- Require final assertions that prove the changed behavior persisted, not just that one label/title is visible.

Rules:

- Generate exactly one task card.
- Keep the task small enough for one implementation session.
- Do not include unrelated future work.
- Do not implement the task.
- Do not create multiple task files unless explicitly requested.
- If the requested task is too broad, split it conceptually but only write the first task card.
- If external research is needed for implementation details, research before writing the task card.
- If a user decision is needed, ask before writing the task card.
- If the task can be safely framed as a spike, prefer a spike over blocking on excessive clarification.

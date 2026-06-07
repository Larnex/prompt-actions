---
description: Implement an accepted task card without planning or staging
argument-hint: "<task-file>"
---

---

Implement the accepted task card at `$1`.

## Purpose

This command implements only an existing task card. It does not generate task cards, stage files, or commit.

Use `/validate-task <task-file>` after implementation to run the validation pass.

## Preflight

Before editing:

- Read the full task file first.
- Read `AGENTS.md`.
- Read related docs referenced by the task.
- Read `docs/PRD.md` only if product behavior is unclear.
- Read `docs/TECHNICAL_DESIGN.md` before architecture, storage, native Android, handoff, or package-choice changes.
- Read relevant ADRs if the task touches architecture, native Android behavior, storage, handoff, or package choices.
- Inspect existing files before modifying them.
- Inspect `package.json` scripts before choosing validation commands.
- Check current git status.
- If unrelated dirty files exist, stop and report them before editing.

## Scope Rules

- Follow the task card as the source of scope.
- Do not modify the task card after product implementation starts unless the user explicitly approves.
- Do not implement out-of-scope items.
- Do not add dependencies unless the task explicitly allows it.
- Do not add backend, telemetry, cloud sync, OpenAI API execution, accessibility automation, or direct auto-submit behavior unless explicitly required by the task.
- Preserve local-first privacy.
- Keep changes small and readable.

## Implementation Rules

- Use TypeScript for React Native code.
- Avoid `any` unless there is a clear reason.
- Prefer documented APIs over guesses.
- Use web/docs/MCP lookup only when current external API/platform behavior matters.
- Do not remove existing functionality to make the task easier unless the task explicitly allows it.
- If the task conflicts with current code or docs, stop and report the conflict before making broad changes.

## E2E Rules During Implementation

- Treat E2E tests as behavioral contracts.
- Do not edit E2E files just because a flow failed.
- If an E2E failure happens during implementation, inspect failure artifacts first and classify it as product bug, test bug, selector bug, timing bug, or setup bug.
- Never delete or weaken an assertion unless replacing it with an equivalent behavioral assertion.
- Add at most one new E2E flow unless the task explicitly requires more.

## Lightweight Checks

Run the smallest relevant checks needed to catch obvious implementation errors, for example:

- `npm run typecheck` for TypeScript changes.
- `npm run lint` for lint-sensitive changes.
- `npm run test` for pure logic/test changes.

Full validation belongs in `/validate-task` unless the task requires it before implementation can continue.

## Final Response

Return:

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Recommended validation command

---
description: Implement and validate an accepted task card
argument-hint: "<task-file> [--commit] [--release-readiness]"
---

Ship the accepted task card:

`$1`

Options:
`${@:2}`

## Purpose

Use this for scoped implementation after a task card already exists and is accepted.

## Procedure

1. Read `CONTEXT.md`, `docs/PRODUCT_SEED.md`, `AGENTS.md`, the task file, and `package.json`.
2. Check git status. Stop if unrelated dirty files would make scope ambiguous.
3. Treat archived docs under `docs/archive/legacy-ai-docs/` as historical reference only, not authoritative product direction.
4. Inspect existing files before editing.
5. Implement the smallest scoped diff.
6. Run the smallest relevant checks.
7. Generate an AI-readable validation report:
   - `npm run validate:report -- --all` when build/config matters.
   - otherwise `npm run validate:report`.
8. Run focused E2E/UI snapshot checks when the task changes user-visible mobile behavior and a device/emulator is available.
9. If `--release-readiness` is present, run `npm run release:readiness` or `npm run release:readiness -- --skip-e2e` with an honest gap note.
10. Review `git diff --stat` and `git diff` against the task scope.
11. Do not stage or commit unless explicitly requested.
12. If `--commit` is present, ask for final approval before committing. Never push.

## Rules

- Use TypeScript for React Native code.
- Avoid `any` unless justified.
- Prefer documented APIs over guesses.
- Do not add dependencies unless the task allows it.
- Preserve local-first privacy.
- Treat E2E flows as behavioral contracts.
- Do not claim checks or manual Android testing unless they actually ran.
- Do not run destructive git commands.

## Final response

Return:

1. Summary
2. Changed files
3. Checks run
4. E2E/manual testing status
5. Validation report paths
6. Acceptance criteria status
7. Staging/commit status
8. Known gaps

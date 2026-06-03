---
description: Sync documentation after implementation
argument-hint: "<changed-area-or-task-file>"
---

Update documentation for:

$@

Before editing:

- Read `AGENTS.md`.
- Read the related task file if provided.
- Inspect the current git diff.
- Read existing docs before changing them.

Rules:

- Do not invent completed features.
- Do not document future work as already done.
- Update `docs/TECHNICAL_DESIGN.md` if architecture, native Android behavior, storage, or tooling changed.
- Update `docs/DEBUGGING.md` if commands, logging, Android tooling, or dev workflow changed.
- Update `README.md` only if user-facing behavior, setup, or portfolio explanation changed.
- Keep docs concise and factual.

Return:

1. Docs changed
2. Why each doc changed
3. What was intentionally not documented
4. Remaining documentation gaps

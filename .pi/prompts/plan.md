---
description: Align on a request and create one focused task card before implementation
argument-hint: "<request>"
---

Plan this request:

`$1`

## Purpose

Use this when a request needs scope alignment before code changes.

## Procedure

1. Read `CONTEXT.md`, `docs/PRODUCT_SEED.md`, `AGENTS.md`, and `package.json`.
2. Inspect current git status.
3. Treat archived docs under `docs/archive/legacy-ai-docs/` as historical reference only, not authoritative product direction.
4. For new product direction, grill the user with focused questions before writing a PRD/spec or task card.
5. Create exactly one focused task card under `tasks/` only from user-approved direction.
6. Stop for user acceptance. Do not implement.

## Task card requirements

Include:

- Goal
- Context
- In scope / out of scope
- Allowed files / forbidden files
- Implementation notes
- Acceptance criteria
- Commands to run
- Manual test checklist
- Risks
- Required final response format

## Rules

- Keep the task small enough for one implementation session.
- Prefer vertical slices that produce a reviewable app state.
- Preserve Android-first, local-first, privacy-preserving scope from `docs/PRODUCT_SEED.md`.
- Do not add backend, telemetry, cloud sync, model API execution, or auto-submit behavior.
- Do not edit product code.

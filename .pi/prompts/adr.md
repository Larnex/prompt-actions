---
description: Create an Architecture Decision Record for one technical decision
argument-hint: "<decision-title>"
---

Create an ADR for:

$@

Before writing:

- Read `AGENTS.md`.
- Read `docs/PRD.md` if it exists.
- Read `docs/TECHNICAL_DESIGN.md` if it exists.
- Inspect relevant project files.
- Do not modify product code.

Create a file under:

`docs/adr/YYYY-MM-DD-<short-kebab-title>.md`

Include:

# ADR: <title>

## Status

Proposed

## Context

What problem requires a decision?

## Options Considered

List realistic options.

## Decision

State the chosen option.

## Consequences

Positive and negative consequences.

## Validation

How will we know this decision works?

Rules:

- Keep it short.
- Do not create ADRs for trivial choices.
- Do not decide based on preference only; mention project constraints.

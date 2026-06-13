# Project Instructions

## Project

This repository contains an Android-first React Native app for contextual prompt templates.

Core product seed:

Selected Android text → `Prompt Actions` contextual action → app receives selected text → user applies a prompt template → user explicitly copies/shares/opens a handoff target.

Use `docs/PRODUCT_SEED.md` as the human-controlled product seed. Older detailed PRD/technical docs were largely AI-generated and are archived under `docs/archive/legacy-ai-docs/`; treat them as historical reference only, not authoritative product direction, unless the user explicitly asks to revive a detail.

## Current MVP Scope

Build Android first.

In scope:

- Android selected-text entry using `ACTION_PROCESS_TEXT`.
- Receive selected text in the app.
- Local prompt templates.
- Template picker.
- Prompt preview and editing.
- Copy generated prompt.
- Share generated prompt.
- Open ChatGPT only as a handoff action.
- Local history.
- Local-first storage.

Out of scope unless a task explicitly says otherwise:

- iOS support.
- Backend.
- User accounts.
- Cloud sync.
- OpenAI API execution.
- Direct ChatGPT automation.
- Auto-submit into ChatGPT.
- Public prompt marketplace.

## Working Rules

Before editing code:

1. Read `CONTEXT.md`, `docs/PRODUCT_SEED.md`, and the relevant task file in `tasks/`.
2. For new product direction, ask focused grill-style questions before writing a new PRD/spec or task card.
3. Inspect current code before architecture, storage, or native Android changes.
4. Use archived docs only as historical reference when helpful or explicitly requested.
5. Inspect existing files before modifying them.

Implementation rules:

- Use TypeScript.
- Avoid `any` unless there is a clear reason.
- Keep changes small and task-scoped.
- Do not introduce new dependencies without explaining why.
- Do not silently change architecture.
- Do not remove functionality to fix type errors.
- Prefer local-first behavior.
- Preserve privacy: selected text must not leave the device unless the user explicitly shares/copies it into another app.
- Do not add a backend unless a task explicitly asks for it.
- Do not implement iOS behavior during Android MVP tasks.

React Native rules:

- Check existing project setup before assuming Expo or bare React Native.
- If this is an Expo project, do not assume Expo Go is enough for native Android integration.
- Native Android changes must be isolated and documented.
- Keep UI components simple and testable.

Android rules:

- Android selected-text behavior is core product context.
- When touching native Android files, explain the manifest/activity changes.
- Do not rely on undocumented ChatGPT deep links as a core feature.

Validation rules:

- After code changes, run the smallest relevant checks.
- Prefer existing package scripts from `package.json`.
- If checks cannot run, explain why.
- Never claim manual Android testing was completed unless it was actually performed.

Git rules:

- Do not commit unless the user explicitly asks.
- Do not rewrite history.
- Do not run destructive git commands.

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues for `Larnex/prompt-actions`. See `docs/agents/issue-tracker.md`.

### Triage labels

Triage uses the default five-label vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

This repo uses a single-context domain-doc layout: root `CONTEXT.md` and root `docs/adr/` when ADRs exist. See `docs/agents/domain.md`.

Response format after implementation:

1. Summary
2. Changed files
3. Checks run
4. Manual testing status
5. Known gaps / follow-up tasks

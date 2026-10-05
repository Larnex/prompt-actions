# Project Instructions

## Source-of-truth map

- Product direction: `docs/PRODUCT_SEED.md`.
- Codebase orientation: `GLOSSARY.md`.
- Historical AI-generated docs: `docs/archive/legacy-ai-docs/` are reference only.

## Working rules

Before editing code:

1. For new product direction, ask focused grill-style questions before writing a PRD/spec/task card.
2. Inspect current code before architecture, storage, or native Android changes.
3. Inspect existing files before modifying them.
4. Use archived docs only when explicitly useful or requested.

Implementation rules:

- Follow `docs/PRODUCT_SEED.md` constraints.
- Use TypeScript.
- Avoid `any` unless there is a clear reason.
- Keep changes small and task-scoped.
- Do not introduce new dependencies without explaining why.
- Do not silently change architecture.
- Do not remove functionality to fix type errors.

React Native rules:

- Check existing project setup before assuming Expo or bare React Native.
- If this is an Expo project, do not assume Expo Go is enough for native Android integration.
- Native Android changes must be isolated and documented.
- Keep UI components simple and testable.

Android rules:

- When touching native Android files, explain the manifest/activity changes.
- Do not rely on undocumented ChatGPT deep links as a core feature.
- `android/` is committed source of truth, not generated output. Edit it directly and never run `expo prebuild` (it would overwrite the popup). See `docs/adr/0003-committed-android-directory-is-native-source.md`.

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

This repo uses a single-context domain-doc layout: root `GLOSSARY.md` and root `docs/adr/` when ADRs exist. See `docs/agents/domain.md`.

## Response format after implementation

1. Summary
2. Changed files
3. Checks run
4. Manual testing status
5. Known gaps / follow-up tasks

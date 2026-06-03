# Task 004: Add Static Template Data and Interpolation

## Goal

Add local default prompt templates and a small TypeScript interpolation function that replaces `{{selection}}` with selected text while preserving line breaks.

## Context

Task 003 implemented the Android `ACTION_PROCESS_TEXT` spike and proved selected text can reach the React Native debug shell. This is the first small task for Milestone 2 from `docs/IMPLEMENTATION_PLAN.md`: prepare local prompt templates and prompt generation logic before building a template picker UI.

## Scope

### In Scope

- Add a typed `PromptTemplate` model for local templates.
- Add a small curated set of default templates using PRD categories.
- Add pure TypeScript prompt interpolation for the MVP `{{selection}}` variable.
- Preserve selected-text line breaks exactly during interpolation.
- Handle missing or empty selected text with a safe generated output or explicit helper result that the future UI can detect.
- Keep all template data local and hardcoded.
- Add lightweight docs or comments only if needed to clarify the template variable contract.

### Out of Scope

- Template picker UI.
- Search, favorites UI, or category screens.
- Prompt preview/edit screen.
- Copy, share, Open ChatGPT, or handoff actions.
- User-created templates, template editing, template deletion, duplication, or persistence.
- Local history or settings.
- Storage libraries, state-management libraries, navigation libraries, or test framework setup.
- Android native changes, iOS behavior, backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, or third-party text submission.

## Allowed Files

- `src/features/templates/` for template types, default data, and interpolation helpers, inspect first
- `src/` shared type/helper files if an existing structure is more appropriate, inspect first
- `docs/TECHNICAL_DESIGN.md` only for a concise note if the template contract needs documenting
- `README.md` only for a concise note if useful

## Forbidden Files

- `android/`
- `ios/`
- `App.tsx` unless a type export/import path requires a very small non-UI adjustment after inspection
- `app.json` or `app.config.ts`
- `package.json`
- Package-manager lockfiles
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Storage, history, backend, telemetry, analytics, OpenAI API, or ChatGPT automation files
- Secret, token, credential, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: use TypeScript, avoid `any`, keep changes small and task-scoped, and preserve local-first privacy.
- Read this task, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md` before editing.
- Use the PRD data model as the starting shape:
  - `id: string`
  - `title: string`
  - `category: string`
  - `body: string`
  - `isFavorite: boolean`
  - `isDefault: boolean`
  - `createdAt: string`
  - `updatedAt: string`
- Keep default templates hardcoded in TypeScript; do not add persistence yet.
- Include only a small curated MVP set, enough to cover several PRD categories without creating a large content task.
- Template interpolation must support the exact MVP variable `{{selection}}`.
- Preserve whitespace and line breaks in the selected text. Do not trim user-selected text during generation unless only checking whether it is empty.
- Do not send selected text or generated prompts over the network.
- Do not add new dependencies or a test framework in this task. If there is no existing test script, document that tests are deferred and rely on typecheck/lint plus code inspection.

## Acceptance Criteria

- [ ] A typed local `PromptTemplate` model exists.
- [ ] Default templates are defined in local TypeScript data.
- [ ] Default templates cover at least Reading, Study, Writing, Thinking, Coding, and Translation categories from the PRD.
- [ ] Every default template body includes `{{selection}}`.
- [ ] A pure interpolation helper replaces all `{{selection}}` occurrences with the provided selected text.
- [ ] Interpolation preserves selected-text line breaks.
- [ ] Empty or whitespace-only selected text is handled explicitly and safely.
- [ ] No UI picker, prompt preview, storage, native Android changes, iOS behavior, backend, telemetry, OpenAI API, or ChatGPT automation is added.
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.

## Commands To Run

Inspect `package.json` first. Expected commands:

- `npm run typecheck`
- `npm run lint`

If a test command exists by the time this task is implemented, run the smallest relevant test command for the interpolation helper. If no test command exists, state that no test script is available.

## Manual Test Checklist

- [ ] Inspect the default template data and confirm the listed PRD categories are represented.
- [ ] Inspect each default template body and confirm it includes `{{selection}}`.
- [ ] Use a local example or temporary debugger inspection to confirm multiline selected text remains multiline after interpolation; do not leave temporary debug code behind.
- [ ] Confirm selected text is not persisted or sent to any backend, telemetry service, OpenAI API, or other third party.
- [ ] Confirm no Android emulator/device validation is claimed for this pure TypeScript task.

## Risks

- Template content could become too broad or polished for this small implementation session.
- Interpolation could accidentally trim or normalize selected text and lose user formatting.
- Adding storage, UI, or test dependencies too early could broaden scope and create churn.
- Duplicate or inconsistent template category names could make the future picker harder to build.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

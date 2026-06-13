# CONTEXT.md

Compact project context for AI agents. Prefer this file plus `docs/PRODUCT_SEED.md` as the first repo-specific orientation documents.

Important: the old detailed PRD, technical design, ADRs, audits, release docs, and implementation plans were largely AI-generated and are now archived. Treat them as historical reference only, not authoritative product direction, unless the user explicitly asks to revive a specific detail.

## Product

Prompt Actions is an Android-first, local-first app for turning selected Android text into reusable AI-ready prompts.

Primary flow:

Selected text in another Android app → Android `Prompt Actions` contextual menu item → native Kotlin popup → choose template → generated prompt → user-mediated copy/share/AI handoff.

The app must never auto-submit into AI apps and must not send selected text to third-party services unless the user explicitly copies, shares, or opens a handoff target.

## Scope guardrails

In scope:

- Android selected-text entry via `ACTION_PROCESS_TEXT`.
- Native Kotlin contextual popup for selected-text runtime.
- Local prompt templates with `{{selection}}` interpolation.
- React Native management UI for templates, history, favorites, and settings.
- Local-first SQLite storage shared between React Native and native Android.
- Copy/share/open-target handoff actions initiated by the user.
- Local validation, Android build checks, and Maestro smoke tests.

Out of scope unless explicitly requested:

- iOS support.
- Backend, accounts, cloud sync, telemetry, analytics.
- OpenAI/model API execution.
- Direct ChatGPT/Claude/Gemini automation.
- Auto-submit into any AI app.
- Public marketplace.
- Dynamic Android menu entries for every template.

## Runtime architecture

Prompt Actions has two surfaces:

1. Native Android popup
   - File area: `android/app/src/main/java/com/promptactions/app/`.
   - Main selected-text activity: `ProcessTextPopupActivity.kt`.
   - Manifest route: `ACTION_PROCESS_TEXT` / `text/plain` targets `.ProcessTextPopupActivity`.
   - Responsibilities: read selected text, load popup-enabled templates, render prompts locally, copy/share/open handoff targets, handle empty/long text states.
   - Must not require React Native bridge startup for selected-text flow.

2. React Native full app
   - Entry: `App.tsx`.
   - Feature modules: `src/features/*`.
   - Shared UI: `src/shared/ui/*`.
   - Responsibilities: manage templates, history, favorites, settings, and local draft/preview surfaces.
   - Current redesign direction: clean product UI, Templates-first, no implementation/debug jargon in normal UI.

## Important modules

- `src/features/templates/`
  - Default templates, template types, grouping/filtering, editor helpers, interpolation, management UI.
  - Pure template logic should stay unit-testable.

- `src/features/storage/`
  - SQLite-backed template/history/settings storage contracts and adapters.
  - RN writes local data through `expo-sqlite`; native Kotlin reads the same app-local database directly.

- `src/features/history/`
  - Local history display helpers and UI.
  - Do not claim native popup history writes exist unless a task implements them.

- `src/features/settings/`
  - Settings display helpers and UI, including AI target settings.

- `android/app/src/main/java/com/promptactions/app/`
  - Native process-text popup, template rendering, shared-template storage reader, AI target detection, fallback templates.

- `e2e/maestro/`
  - Maestro smoke flows. Treat flows as behavioral contracts, not disposable scaffolding.

## Storage contract

Shared local storage direction is SQLite.

- React Native uses `expo-sqlite`.
- Native Kotlin reads the same local DB via Android SQLite APIs.
- Template fields used by native popup include title/body, popup enabled state, ordering, favorite/category metadata, and stable IDs.
- Native popup must fall back safely if DB/table/templates are missing or unreadable.

Do not change schema, migration behavior, or native storage assumptions without inspecting current code and, only if useful, the archived technical design/SQLite ADR as historical reference.

## Validation commands

Inspect `package.json` before adding/changing scripts.

Common checks:

- `npm run validate` — TypeScript, lint, unit tests.
- `npm run validate:all` — local validation + Expo config + Android debug build.
- `npm run validate:report` — generate `.ai/reports/latest-validation.md` and `.ai/reports/latest-validation.json`.
- `npm run validate:report -- --all` — full AI-readable validation report.
- `npm run validate:android` — Gradle debug build.
- `npm run validate:android:regeneration` — native regeneration/plugin drift check.
- `npm run release:readiness` — automated gate plus explicit manual gaps.
- `npm run release:readiness -- --skip-e2e` — honest release gate when device E2E is intentionally unavailable.

E2E/UI checks:

- `npm run e2e:rn:smoke` — RN management smoke, requires dev build/Metro setup.
- `npm run e2e:native:happy`
- `npm run e2e:native:empty`
- `npm run e2e:native:long`
- `npm run e2e:native:polish`
- `npm run e2e:native:extra-long`
- `npm run ui:snapshot`
- `npm run ui:snapshot:before -- <task-id>`
- `npm run ui:snapshot:after -- <task-id>`
- `npm run ui:compare -- --task <task-id>`

Automated checks never prove real source-app manual Android validation unless that test was actually performed and recorded.

## Manual Android checks automation does not prove

Before public demo/release claims, manually verify as relevant:

- Source-app contextual menu exposes `Prompt Actions`.
- Cold selected-text launch from a real source app.
- Already-running selected-text launch from a real source app.
- Copy payload contains the full generated prompt.
- Share payload contains the full generated prompt.
- ChatGPT handoff payload/fallback behavior if installed.
- No backend/API/telemetry/model submission.

## AI workflow

Default task loop:

1. Read this file, `docs/PRODUCT_SEED.md`, the active task file, `AGENTS.md`, and `package.json`.
2. Treat archived docs as historical reference only. Do not use archived PRD/technical/ADR content as authoritative product direction unless the user explicitly asks.
3. For new product direction, use a grill-style clarification loop before writing a new PRD/spec or task card.
4. Inspect current code before editing.
5. Keep diffs small and task-scoped.
6. Preserve privacy/local-first behavior.
7. Run the smallest relevant checks, then generate validation report when implementation is complete.
8. Report manual testing status honestly.

Preferred planning style:

- For unclear product/architecture work: ask focused questions first.
- For larger features: start from `docs/PRODUCT_SEED.md`, grill the user, then create a new user-approved PRD/spec.
- Create task cards only from user-approved direction.
- Prefer vertical slices that produce a reviewable app state.
- Do not broaden scope during implementation.

## E2E failure protocol

After any Maestro/E2E failure:

1. Read the failure artifact.
2. Inspect screenshot, hierarchy/window XML, and logs when available.
3. Classify as product bug, test bug, selector bug, timing bug, or setup bug.
4. Only then edit product or test code.
5. Do not delete or weaken assertions unless replacing with equivalent or stronger behavioral assertions.
6. After two failures in the same flow, stop patching and diagnose from artifacts.

## Documentation map

- `docs/PRODUCT_SEED.md` — short human-controlled app seed for future grill/PRD work.
- `tasks/` — new user-approved active task cards created by the current workflow.
- `tasks/archive/` — historical AI-generated/completed task cards; do not scan by default.
- `docs/archive/legacy-ai-docs/` — archived AI-generated PRD, technical design, ADRs, audits, manual-test notes, release docs, and old implementation plans; historical reference only.
- `docs/archive/AI_AUTOMATED_CODING_WORKFLOW_PLAN.md` — archived historical workflow implementation plan; do not read by default.

## Current product direction

Native popup remains the fast selected-text runtime surface.

React Native redesign direction:

- Templates-first product UI.
- Bottom navigation or simple equivalent for Templates, History, Favorites, Settings.
- Compact rows grouped by popup visibility.
- Hide implementation details such as SQLite, native popup internals, package names, sort order, storage smoke controls, and debug refresh actions from normal UI.
- Preserve existing real behavior while moving actions into cleaner screens.

## Git and dependency rules

- Do not commit, push, reset, rebase, clean, or rewrite history unless explicitly requested.
- Do not stage unrelated files.
- Do not add dependencies without task scope and explanation.
- Use npm and `package-lock.json`.
- For Expo/RN dependency changes, prefer `npx expo install` when appropriate.

# CONTEXT.md

Fast codebase orientation for AI agents. Keep this file compact and navigational.

## Runtime architecture

Prompt Actions has two surfaces:

1. Native Android popup
   - Area: `android/app/src/main/java/com/promptactions/app/`.
   - Main selected-text activity: `ProcessTextPopupActivity.kt`.
   - Manifest route: `ACTION_PROCESS_TEXT` / `text/plain` targets `.ProcessTextPopupActivity`.
   - Must not require React Native bridge startup for the selected-text flow.

2. React Native management app
   - Entry: `App.tsx`.
   - Feature modules: `src/features/*`.
   - Shared UI: `src/shared/ui/*`.

## Important modules

- `src/features/templates/` — template types, defaults, interpolation, grouping/filtering, editor helpers, management UI.
- `src/features/storage/` — SQLite-backed template/history/settings storage contracts and adapters.
- `src/features/history/` — local history display helpers and UI.
- `src/features/settings/` — settings display helpers and UI, including AI target settings.
- `android/app/src/main/java/com/promptactions/app/` — native popup, template rendering, shared storage readers, AI target detection, fallback templates.
- `e2e/maestro/` — Maestro smoke flows; treat as behavioral contracts.

## Storage notes

Shared local storage uses SQLite.

- React Native writes through `expo-sqlite`.
- Native Kotlin reads the same app-local database directly.
- Native popup must fall back safely if DB/table/templates/settings are missing or unreadable.
- Inspect current code before changing schema, migrations, or native storage assumptions.

## Validation commands

Inspect `package.json` before changing scripts.

Common checks:

- `npm run validate` — TypeScript, lint, unit tests.
- `npm run validate:all` — local validation + Expo config + Android debug build.
- `npm run validate:report` — generate AI-readable validation report.
- `npm run validate:android` — Gradle debug build.
- `npm run release:readiness` — automated gate plus explicit manual gaps.

E2E/UI checks:

- `npm run e2e:rn:smoke`
- `npm run e2e:native:happy`
- `npm run e2e:native:empty`
- `npm run e2e:native:long`
- `npm run e2e:native:polish`
- `npm run e2e:native:extra-long`
- `npm run ui:snapshot`

Automated checks never prove real source-app manual Android validation unless that test was actually performed and recorded.

## Language

**Prompt template**:
A reusable prompt pattern that the user manages and can choose to show in the selected-text popup.
_Avoid_: Prompt, favorite

**Prompt history item**:
A generated prompt the user has explicitly saved for later reference.
_Avoid_: Archived template, prompt template

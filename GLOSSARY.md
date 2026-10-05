# GLOSSARY.md

Fast codebase orientation for AI agents. Keep this file compact and navigational.

## Runtime architecture

Prompt Actions has two surfaces:

1. Native Android popup
   - Area: `android/app/src/main/java/com/promptactions/app/`.
   - Main selected-text activity: `ProcessTextPopupActivity.kt`.
   - Manifest route: `ACTION_PROCESS_TEXT` / `text/plain` targets `.ProcessTextPopupActivity`.
   - Must not require React Native bridge startup for the selected-text flow.
   - `android/` is committed, hand-maintained source (not generated). Never run `expo prebuild`; see `docs/adr/0003-committed-android-directory-is-native-source.md`.

2. React Native management app
   - Entry: `App.tsx`.
   - Feature modules: `src/features/*`.
   - Shared UI: `src/shared/ui/*`.

## Important modules

- `src/features/templates/` — template types, defaults, selection variable, grouping/filtering, editor helpers, management UI.
- `src/features/storage/` — SQLite-backed template/settings storage contracts and adapters.
- History / saved generated prompts are deferred from the MVP and should not have user-facing storage or UI workflows.
- `src/features/settings/` — settings display helpers and UI, including AI target settings.
- `android/app/src/main/java/com/promptactions/app/` — native popup, template rendering, shared storage readers, AI target detection, fallback templates.
- Native popup seams (plain Kotlin, JVM-tested): `PopupState.kt` (Popup state + holder), `Handoff.kt` (Handoff outcome + port), `TemplateRowHeuristics.kt` (row icon/description). `ProcessTextPopupActivity.kt` only renders; its Robolectric test is limited to rendering smoke tests, plus `AndroidHandoffPortTest` for the Android adapter.
- `contracts/native-shared.json` — facts the app and native popup must agree on; verified by `src/features/native/nativeSharedContract.test.ts` and `NativeSharedContractTest.kt`.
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
- `npm run validate:android:unit` — Kotlin JVM unit tests (includes the native contract test).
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
A reusable prompt pattern that the user manages and can choose to show in the selected-text popup. Bundled defaults and user-created templates behave as normal local templates.
_Avoid_: Prompt, favorite

**Popup visibility**:
Whether a prompt template is shown in the selected-text popup. It is managed from the template list, not from the prompt template editor.
_Avoid_: Context menu action

**Prompt history item**:
A generated prompt the user has explicitly saved for later reference. Deferred from the MVP unless the user re-opens saved-prompt workflows.
_Avoid_: Archived template, prompt template, recent activity

**Settings screen**:
A secondary management surface for local app preferences and recovery actions. It is reachable from Templates but is not a primary home surface.
_Avoid_: Settings tab, standalone home section

**AI handoff target**:
An installed AI app destination that can receive a generated prompt through an explicit user action. It can be enabled or hidden in Settings, but opening it still requires an explicit action from the generated-prompt preview.
_Avoid_: Auto-submit target, model integration, placeholder target

**Handoff outcome**:
How a generated prompt reached an AI handoff target after the explicit user action: nothing happened because the prompt was empty, it was copied and shared directly into the target, it was copied and the target was only opened, or it was copied but the target could not be started.
_Avoid_: Handoff result, handoff status, send result

**Popup state**:
What the selected-text popup is showing: the prompt template list (saved, bootstrap defaults, or empty), the selected prompt template and its generated prompt, and which AI handoff targets are visible. Resolved by a plain state holder (`PopupState.kt`); the Activity only renders it.
_Avoid_: Popup view model, picker content

**Native contract**:
The shared file (`contracts/native-shared.json`) of facts the app and the native popup must agree on. TypeScript and Kotlin keep their own constants; tests on both sides verify them against it.
_Avoid_: Codegen schema

**Bootstrap defaults**:
What the popup shows when the database is missing. Equal to the default prompt templates and default AI handoff targets.
_Avoid_: Fallback templates, hardcoded templates

**Popup state**:
What the selected-text popup is showing: the template list (saved, bootstrap defaults, or empty), which AI handoff targets are visible, and the generated-prompt preview. Decided in plain Kotlin; the Activity only renders it.
_Avoid_: Popup UI, screen state

**Handoff outcome**:
How a generated prompt reached an AI handoff target: `EmptyPrompt`, `SharedDirect`, `OpenedOnly`, or `Unavailable`. The prompt is always copied first; a handoff never auto-submits. The Activity maps the outcome to user feedback.
_Avoid_: Handoff result, share status

**Template management**:
The create, edit, duplicate, delete and popup-visibility actions on the user's prompt templates. Held by one plain TypeScript store (no React import) that the Templates screen only renders; actions are serialized, and results that arrive after the screen is gone are discarded.
_Avoid_: Template controller, template CRUD

**Template action outcome**:
The single result every template management action returns: saved, failed with a message, or saved but the refresh afterward failed. The screen decides where to show it; the editor stays open on any failure.
_Avoid_: Template save result, storage status

# RN Redesign Audit and Navigation Decision

## Summary

Task 071 completes the RN-0 baseline for the React Native management UI redesign. The repository already has a current cleanup audit and two ADRs for the major setup choices. Current inspection confirms those decisions still match the app shape:

- The Android selected-text flow is native Kotlin through `ProcessTextPopupActivity`.
- The React Native app launches from the app icon through the existing single Expo entry (`expo/AppEntry.js`) and `App.tsx`.
- React Native owns template management, local history, settings, and an explicitly local draft/preview utility.
- The next redesign slice should add a product app shell/design-system foundation without replacing every screen at once.

## Current React Native surfaces to preserve

### App shell and orchestration

`App.tsx` is still the root React Native entry. It coordinates SQLite-backed templates, settings, history, local draft prompt generation, copy/share, and explicit save-to-history behavior.

Preserve in future slices:

- storage initialization for templates, settings, and history
- explicit local prompt copy/share/save actions
- local-first error/status handling
- app icon launch into the RN management surface
- no selected-text routing through React Native navigation

### Templates

`src/features/templates/TemplateManagementList.tsx` is the main management surface today. It provides search, create, edit, duplicate, delete, favorite, and popup-visible toggles.

Preserve:

- `template-management-root` startup selector until the replacement flow is updated
- create/edit validation behavior from `TemplateEditor.tsx`
- favorite and popup-enabled persistence
- `{{selection}}` warning/validation in editor copy
- native popup sync through shared SQLite rows

### Local draft/preview utility

`TemplatePicker.tsx` and the local source input in `App.tsx` support a local-only prompt preview path. This is useful for testing/previewing templates and for explicit local history saves, but it should not be presented as the primary selected-text workflow.

Preserve until a later scoped task decides otherwise:

- `local-source-text-input` if history E2E still depends on it
- prompt generation from local text
- explicit `Save to history` only after the user generates a prompt
- copy/share as user-triggered handoff actions

### History

`HistorySection.tsx` shows saved local prompts and supports copy, delete, clear, and refresh. It correctly states that prompts are not saved automatically.

Preserve:

- explicit-save privacy model
- copy/delete/clear behavior and confirmations
- no claim that native popup writes history unless a future task implements it

### Settings

`SettingsSection.tsx` manages history saving, default-template reset, and AI target toggles. It still exposes some implementation details, but current copy accurately states that the native popup reads settings when available and falls back safely.

Preserve:

- history enabled toggle
- reset bundled defaults while keeping custom templates/history/settings according to current behavior
- AI target enable/disable persistence used by the native popup when readable

## Impacted Maestro flows and selectors

Future RN redesign tasks should update E2E flows in the same task whenever they change visible copy, ordering, or selectors used by these flows:

- `e2e/maestro/_shared/open-template-management.yaml`
  - waits for `template-management-root`; Task 072 should preserve this selector or update every RN flow using the shared startup helper.
- `e2e/maestro/management-ui-cleanup.yaml`
  - asserts current management shell copy, local draft copy, settings helper copy, and absence of storage-smoke debug UI.
- `e2e/maestro/template-editor-create-edit.yaml`
  - depends on template management/editor selectors and validation text.
- `e2e/maestro/template-editor-duplicate-delete.yaml`
  - depends on management search, duplicate/delete selectors, confirmation selectors, and empty-state copy.
- `e2e/maestro/history-save-copy-delete-clear.yaml`
  - depends on `local-source-text-input`, prompt generation, prompt preview, save-history button, and history selectors.
- `e2e/maestro/template-reset-defaults.yaml`
  - depends on settings selectors and reset/status copy.
- `e2e/maestro/template-editor-popup-sync.yaml`
  - depends on RN-created popup-enabled template data being visible in the native popup.

Native-only flows such as `process-text-happy.yaml`, `process-text-empty.yaml`, `process-text-long.yaml`, `native-popup-m16-polish.yaml`, and `native-popup-extra-long-actions.yaml` should remain unaffected by RN navigation unless storage setup or native popup sync changes.

## Navigation decision

Status: accepted.

Use React Navigation for the RN management UI redesign, as recorded in `docs/adr/2026-06-07-use-react-navigation-for-rn-management-ui.md`.

Why this remains the safest choice:

- The app currently uses a single Expo entry and root `App.tsx`, so React Navigation can be introduced incrementally.
- The redesign needs top-level Templates, History, Favorites, Settings, and editor/detail flows.
- Expo Router would require a larger file-router migration before product UI work.
- In-file section state would avoid dependencies but becomes awkward for editor/detail navigation and back behavior.
- Android `ACTION_PROCESS_TEXT` must continue targeting the native popup Activity, not RN navigation.

Task 072 may add the smallest React Navigation setup needed for the shell. It should not introduce Expo Router in parallel.

## Styling decision

Status: accepted.

Use React Native `StyleSheet` primitives before NativeWind, as recorded in `docs/adr/2026-06-07-use-stylesheet-primitives-before-nativewind.md`.

Why this remains the safest choice:

- Current components already use `StyleSheet`, and no Tailwind/NativeWind setup exists.
- The first redesign slices already carry risk from navigation, component extraction, selectors, and storage preservation.
- Deferring NativeWind avoids Babel/Metro/config churn while the shell and compact rows stabilize.
- A small design-system layer can still centralize colors, spacing, typography, rows, cards, buttons, toggles, headers, and empty states.

Task 072 should avoid NativeWind, Tailwind, and animation dependencies unless a new task explicitly changes this decision.

## Task 072 implementation boundary

Recommended next task: `tasks/072-rn-app-shell-and-design-system-foundation.md`.

Small implementation boundary:

- Add React Navigation dependencies/setup only if the task explicitly allows package changes.
- Introduce a root management app shell with top-level Templates, History, Favorites, and Settings destinations, or a documented smaller first version if dependency setup must be split.
- Add shared `StyleSheet` design primitives/components for:
  - screen container
  - header/app icon tile
  - section header/count
  - search field
  - compact row/card foundation
  - primary/secondary/destructive buttons
  - toggle row
  - empty state
- Keep current template, history, settings, and local draft content mostly intact behind the new shell where possible.
- Preserve storage initialization and all existing management actions.
- Preserve stable test IDs or update focused Maestro flows in the same task.

Out of scope for Task 072 unless its task card explicitly allows it:

- full compact Templates row redesign
- moving duplicate/delete into editor/detail
- removing local draft/preview from normal UI
- native Android changes
- storage schema changes
- NativeWind/Tailwind/Reanimated setup
- backend, telemetry, model/API execution, auto-submit, cloud sync, or iOS behavior

## Validation guidance

For this documentation/decision task, `git diff --check` is sufficient.

For Task 072, expected checks should normally include:

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- focused Maestro flow updates/runs if navigation or visible selectors change

Manual app-icon launch and RN management UI smoke testing should be reported only if performed on an installed development build. Native source-app selected-text testing is not required for RN-only shell changes unless native popup routing/storage behavior changes.

## Privacy and scope guardrails

- Selected text and generated prompts stay local unless the user explicitly copies, shares, saves to history, or hands off a prompt.
- Do not add automatic native-popup history writes during the RN redesign unless a future scoped task designs and validates it.
- Do not send selected text, generated prompts, history, settings, or templates to backend services or model APIs.
- Do not add telemetry or analytics.
- Do not add direct AI-app automation, accessibility text injection, or auto-submit behavior.

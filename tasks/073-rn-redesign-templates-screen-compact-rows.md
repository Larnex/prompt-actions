# Task 073: RN Redesign Templates Screen Compact Rows

## Goal

Redesign the Templates tab into a compact product-facing template control panel with searchable `Shown in popup` and `Hidden templates` sections.

## Context

This task belongs to Milestone RN-2 from `docs/IMPLEMENTATION_PLAN.md`: Redesigned Templates screen. It follows `tasks/072-rn-app-shell-and-design-system-foundation.md`, which introduced the React Navigation shell and shared `StyleSheet` UI primitives.

Preserve:

- Android-first scope.
- Native Kotlin popup as the `ACTION_PROCESS_TEXT` selected-text runtime surface.
- React Native as the local management surface for templates, history, favorites, settings, and explicitly local draft/preview utility.
- Existing SQLite-backed template persistence and native-popup sync contract.
- Existing template management behavior: create, edit, duplicate, delete, favorite, and popup visibility toggle.
- Local-first privacy: selected text/generated prompts remain local unless the user explicitly copies, shares, saves, or hands off.

## Scope

### In Scope

- Update the Templates tab/list to show compact template rows grouped by popup visibility:
  - `Shown in popup`
  - `Hidden templates`
- Add or wire a search field that filters both groups by product-facing template text.
- Make rows product-facing and compact, showing only:
  - favorite star/toggle affordance
  - local icon/category affordance if already available locally
  - template title
  - one-line description/body preview
  - popup on/off toggle
- Keep favorite and popup visibility toggles directly usable from the row.
- Make tapping a row open the existing template editor/detail surface.
- Keep `+ New template` or equivalent create-template action reachable from the Templates screen.
- Reuse or lightly extend shared `StyleSheet` UI primitives from `src/shared/ui/**`.
- Update or add focused Maestro coverage for the redesigned Templates screen basics: search, grouped rows, favorite toggle, popup visibility toggle, and opening the editor from a row.
- Preserve stable test IDs where feasible, especially `template-management-root` and editor/create selectors used by existing flows.

### Out of Scope

- Full template editor/detail redesign.
- Moving duplicate/delete actions into editor/detail if that is not already how the current UI works.
- Removing the local draft/preview utility from normal UI.
- Redesigning History, Favorites, or Settings beyond what is needed for tab navigation selectors.
- Reordering/drag-and-drop.
- Native Android/Kotlin, manifest, Gradle, config plugin, or app config changes.
- Storage schema or migration changes.
- Native popup UI changes.
- NativeWind, Tailwind, Reanimated, icon-library, FlashList, bottom-sheet, backend, telemetry, analytics, model/API execution, direct AI automation, auto-submit, cloud sync, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `tasks/073-rn-redesign-templates-screen-compact-rows.md`.
- `App.tsx`.
- `src/features/templates/TemplateManagementList.tsx`.
- `src/features/templates/TemplateEditor.tsx`, only if needed to preserve editor opening/create selectors after row changes.
- `src/features/templates/templateBodyPreview.ts` and related tests, only if a small pure helper adjustment is needed for one-line row previews.
- `src/features/templates/templateFilters.ts` and related tests, only if search/group filtering needs a small pure helper adjustment.
- `src/shared/ui/**`.
- `e2e/maestro/management-ui-cleanup.yaml` or a new focused `e2e/maestro/*templates*.yaml` flow.
- `e2e/maestro/template-editor-create-edit.yaml`, `e2e/maestro/template-editor-duplicate-delete.yaml`, `e2e/maestro/template-editor-popup-sync.yaml`, `e2e/maestro/template-management-empty-states.yaml`, and `e2e/maestro/template-reset-defaults.yaml`, only to update selectors/copy broken by the compact row redesign.
- `e2e/maestro/_shared/open-template-management.yaml`, only if the Templates tab startup/opening helper needs selector updates.
- `e2e/maestro/README.md`, only if needed to document a new focused flow.

Inspect only unless needed for selector/copy preservation:

- `src/features/history/**`.
- `src/features/settings/**`.
- `src/features/storage/**`.
- `e2e/maestro/_shared/**`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/RN_REDESIGN_AUDIT_AND_NAVIGATION_DECISION.md`.
- Related ADRs.

## Forbidden Files

- `android/**`.
- `plugins/**`.
- `app.json`.
- Native Android manifest/Kotlin/Gradle files.
- Storage schema/migration changes.
- `package.json` and `package-lock.json` unless the current code cannot satisfy this task without a dependency, in which case stop and report before changing dependencies.
- `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, README, demo notes, release-readiness docs unless a concrete doc-sync need appears.
- Secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Follow `AGENTS.md`, `docs/PRD.md`, and `docs/TECHNICAL_DESIGN.md` privacy/scope constraints.
- Use `StyleSheet` and existing shared UI primitives; do not introduce NativeWind/Tailwind or new UI dependencies.
- Keep storage state in the existing owner; do not introduce a global store.
- Do not route Android `ACTION_PROCESS_TEXT` through React Navigation.
- Preserve existing template persistence fields used by native popup sync, especially favorite state, popup visibility, and sort order storage.
- Compact rows should not show full prompt bodies, sort order, default metadata, SQLite/storage internals, package names, repeated duplicate/delete button stacks, or debug refresh controls.
- If full destructive/edit actions currently live on each list card, keep the behavior reachable through the existing editor/detail path or leave only the minimum row affordance necessary for existing flows; do not remove functionality outright to improve visuals.
- Use stable `testID` values for row actions so Maestro does not depend only on visible copy.

## Acceptance Criteria

- [ ] Templates tab opens to a product-facing Templates screen with `+ New template` or equivalent create action reachable.
- [ ] Templates are grouped into `Shown in popup` and `Hidden templates` by `isEnabledInPopup`.
- [ ] Each section shows an accurate count for the currently filtered rows.
- [ ] Search filters both groups by product-facing template text.
- [ ] Template rows are compact and show favorite, local icon/category affordance if available, title, one-line preview, and popup on/off toggle.
- [ ] Rows do not show full prompt body, sort order, default metadata, SQLite/storage internals, package names, debug refresh controls, or repeated duplicate/delete button stacks.
- [ ] Favorite state remains visible and toggleable from the row, and persistence still works.
- [ ] Popup visibility remains visible and toggleable from the row, and native-popup sync storage remains valid.
- [ ] Tapping a row opens the existing template editor/detail surface for that template.
- [ ] Existing create/edit/duplicate/delete behavior remains reachable.
- [ ] Existing local draft/preview and explicit save-to-history behavior remain reachable if they existed after Task 072.
- [ ] A focused Maestro flow is added or updated for redesigned Templates screen behavior.
- [ ] No native Android, storage schema, backend, telemetry, model/API, auto-submit, cloud sync, or iOS behavior is added.

## Commands To Run

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `git diff --check`
- If an emulator/device and installed dev build are available: `npm run e2e -- e2e/maestro/management-ui-cleanup.yaml` or the new focused Templates flow.

## Manual Test Checklist

- App icon launch opens the React Native management UI on the Templates tab.
- Templates screen shows grouped compact rows for visible and hidden popup templates.
- Search narrows both groups and updates counts.
- Favorite toggle and popup visibility toggle update the row state and persist after app reload.
- Tapping a template row opens the editor/detail surface.
- Create, edit, duplicate, delete, local draft/preview, and save-to-history remain reachable where they existed before this task.
- Android selected-text entry is not manually required for this RN-only task unless native routing is unexpectedly changed.
- Manual claims require actual emulator/device execution; otherwise report not performed.

## Risks

- Compacting rows can accidentally remove existing template CRUD behavior instead of relocating it.
- E2E selectors may break if visible copy and row structure change without stable `testID`s.
- Toggling popup visibility must continue writing the same SQLite fields that the native Kotlin popup reads.
- Search/group helpers can drift from existing category/favorite/template filtering behavior.
- Visual cleanup could accidentally remove local-first privacy cues around draft/preview actions.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

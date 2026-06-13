# Task 072: RN App Shell and Design System Foundation

## Goal

Introduce the first React Native redesign slice: a product app shell with top-level management navigation and reusable `StyleSheet` design primitives, while preserving existing storage initialization and management behavior.

## Context

This task belongs to Milestone RN-1 from `docs/IMPLEMENTATION_PLAN.md`: App shell and design system foundation. It follows `tasks/071-rn-redesign-audit-and-navigation-decision.md`.

Decisions already accepted:

- `docs/adr/2026-06-07-use-react-navigation-for-rn-management-ui.md`: use React Navigation for the React Native management UI.
- `docs/adr/2026-06-07-use-stylesheet-primitives-before-nativewind.md`: use React Native `StyleSheet` primitives before NativeWind.

Preserve:

- Android-first scope.
- Native Kotlin popup as the `ACTION_PROCESS_TEXT` selected-text runtime surface.
- React Native as the management surface for templates, history, settings, and explicitly local draft/preview utility.
- Existing SQLite-backed template, history, and settings storage behavior.
- Existing template management behavior: create, edit, duplicate, delete, favorite, and popup visibility toggle.
- Local-first privacy: selected text/generated prompts remain local unless the user explicitly copies, shares, saves, or hands off.

## Scope

### In Scope

- Install the minimal React Navigation dependencies needed for a bottom-tab app shell using Expo-compatible versions.
- Add a bottom-tab React Navigation shell with top-level destinations:
  - `Templates` as the default tab.
  - `History`.
  - `Favorites`.
  - `Settings`.
- Keep current screen content mostly intact behind the new shell:
  - Templates tab contains template management plus the existing local draft/preview utility.
  - History tab contains the existing history section.
  - Settings tab contains the existing settings section.
  - Favorites tab may be a focused foundation screen that lists favorite templates or shows a clean empty state; full favorite management remains future scope.
- Add shared `StyleSheet` design-system primitives/components for future redesign slices, including at least:
  - screen container
  - app/header treatment
  - section header with optional count
  - search field primitive
  - compact row/card primitive
  - primary/secondary/destructive button primitive
  - toggle row primitive
  - empty state primitive
- Remove or rewrite visible product-shell copy that mentions implementation internals such as SQLite, package names, fallback internals, or debug storage controls.
- Preserve stable test IDs where feasible, especially `template-management-root` and `local-source-text-input`.
- Add or update a focused Maestro flow that validates the new app shell tabs and key visible management surfaces.

### Out of Scope

- Full compact Templates row redesign.
- Moving duplicate/delete actions into editor/detail.
- Full template editor/detail navigation flow.
- Full Favorites screen behavior beyond shell/foundation.
- Removing or relocating local draft/preview from normal UI.
- Native Android/Kotlin, manifest, Gradle, config plugin, or app config changes.
- Storage schema or migration changes.
- NativeWind, Tailwind, Reanimated, icon-library, FlashList, bottom-sheet, backend, telemetry, analytics, model/API execution, direct AI automation, auto-submit, cloud sync, iOS behavior, secrets, or local environment changes.

## Allowed Files

- `tasks/072-rn-app-shell-and-design-system-foundation.md`.
- `package.json`.
- `package-lock.json`.
- `App.tsx`.
- `src/shared/ui/**`.
- `src/features/settings/SettingsSection.tsx`, for product-facing copy cleanup only.
- `src/features/templates/TemplateEditor.tsx`, for product-facing copy cleanup only.
- `e2e/maestro/management-ui-cleanup.yaml` or a new focused `e2e/maestro/*app-shell*.yaml` flow.
- `e2e/maestro/history-save-copy-delete-clear.yaml`, only to account for History moving behind a tab.
- `e2e/maestro/template-reset-defaults.yaml`, only to account for Settings moving behind a tab.
- `e2e/maestro/_shared/dismiss-expo-dev-client-ui.yaml`, only if the focused shell flow reveals Expo dev-client chrome is not dismissed reliably.
- `e2e/maestro/README.md`, only if needed to document the added/updated flow.

Inspect only unless needed for selectors/copy preservation:

- `src/features/templates/**`.
- `src/features/history/**`.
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
- `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, README, demo notes, release-readiness docs unless a concrete doc-sync need appears.
- Secret, token, backend, telemetry, analytics, or local environment files.

## Implementation Notes

- Use `npx expo install` for Expo-compatible runtime packages where applicable.
- React Navigation setup should be minimal and incremental from the existing `App.tsx` entry. Do not introduce Expo Router or an `app/` directory.
- Current React Navigation docs indicate bottom tabs require `@react-navigation/native`, `@react-navigation/bottom-tabs`, and peer dependencies such as `react-native-screens` and `react-native-safe-area-context` in Expo projects.
- Use `StyleSheet`/typed primitives, not NativeWind/Tailwind.
- Keep storage state in one place for this slice; do not introduce a global store.
- Do not route Android `ACTION_PROCESS_TEXT` through React Navigation.
- If a tab shell changes Maestro startup expectations, update the focused E2E flow in this task.
- Avoid product copy that exposes SQLite, package names, fallback behavior, or architecture details. It is fine for docs/tests to mention technical details, but normal app UI should be product-facing.

## Acceptance Criteria

- [ ] App launches to a React Navigation shell with `Templates` selected by default.
- [ ] Top-level navigation exposes `Templates`, `History`, `Favorites`, and `Settings`.
- [ ] Existing template storage initialization and template management behavior remain reachable from the Templates tab.
- [ ] Existing local draft/preview and explicit save-to-history behavior remain reachable.
- [ ] Existing history list/actions remain reachable from the History tab.
- [ ] Existing settings toggles/reset-defaults behavior remains reachable from the Settings tab.
- [ ] Favorites tab has a product-facing foundation screen with favorite template visibility or a clean empty state.
- [ ] Shared `StyleSheet` UI primitives exist for the items listed in Scope.
- [ ] Normal product UI no longer mentions SQLite, package names, fallback internals, or debug storage controls.
- [ ] A focused Maestro flow is added or updated for the shell/tab behavior.
- [ ] Existing history/reset-default Maestro flows are updated if the tab shell moves their target sections off the Templates screen.
- [ ] No native Android, storage schema, backend, telemetry, model/API, auto-submit, cloud sync, or iOS behavior is added.

## Commands To Run

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `git diff --check`
- If an emulator/device and installed dev build are available: `npm run e2e -- e2e/maestro/management-ui-cleanup.yaml` or the new focused app-shell flow.

## Manual Test Checklist

- App icon launch opens the React Native management UI on the Templates tab.
- Bottom tabs navigate to Templates, History, Favorites, and Settings.
- Template management actions remain visible from Templates.
- Local draft input remains reachable and does not send text off-device automatically.
- History and Settings sections remain reachable from their tabs.
- Android selected-text entry is not manually required for this RN-only shell task unless native routing is unexpectedly changed.
- Manual claims require actual emulator/device execution; otherwise report not performed.

## Risks

- Navigation setup can break Expo dev-client startup or Maestro selectors.
- Moving existing sections behind tabs can hide workflows that previous E2E flows expect in a single scroll.
- Adding dependencies can cause TypeScript/lint/native compatibility issues if versions are not Expo-compatible.
- Copy cleanup could accidentally remove important local-first privacy language.
- Settings copy cleanup must not change stored AI target behavior or imply automatic model/API execution.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

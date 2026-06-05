# Task 063: Polish Template Management Empty and Error States

## Goal

Polish the React Native template-management empty, loading, and storage-error states so the full app feels like a clear management surface and gives users safe local recovery actions.

## Context

This task belongs to Milestone 17 from `docs/IMPLEMENTATION_PLAN.md`: React Native full-app management UI cleanup implementation. It follows the native popup polish tasks through `tasks/062-m16-add-native-popup-generated-state-back-navigation.md` and uses `docs/REACT_NATIVE_MANAGEMENT_UI_CLEANUP_AUDIT.md` as the cleanup source.

The native Kotlin popup remains the selected-text flow. The React Native app remains the full-app management surface for local templates, history, settings, and local prompt drafting. Preserve all template management capabilities: create, edit, duplicate, delete, favorite, and enable/disable in popup.

## Scope

### In Scope

- Polish React Native template-management empty/loading/error copy and layout.
- Make the empty-template state actionable from the management surface with a clear create-template path.
- Keep storage-error states local-first and recoverable with retry/refresh actions where handlers already exist.
- Improve local prompt draft/template-picker empty copy so it does not imply Android selected-text enters the React Native picker.
- Add or update focused Maestro coverage for the user-visible empty/error polish that is feasible through existing React Native e2e flows.
- Preserve existing stable `testID`s unless the same task updates affected Maestro flows.

### Out of Scope

- New navigation or app-shell architecture.
- Removing local prompt drafting, prompt preview, copy/share, or explicit save-to-history behavior.
- Changing template CRUD behavior or storage schema.
- Native Android/Kotlin, config plugin, Gradle, manifest, or process-text routing changes.
- Backend, cloud sync, telemetry, analytics, OpenAI/model API execution, auto-submit, accessibility automation, iOS behavior, secrets, or local environment changes.
- Dependency changes.

## Allowed Files

- `App.tsx`.
- `src/features/templates/TemplateManagementList.tsx`.
- `src/features/templates/TemplatePicker.tsx`.
- `src/features/settings/SettingsSection.tsx`, only for directly related stale settings empty/error/helper copy if needed.
- `src/features/history/HistorySection.tsx`, only for directly related empty/error copy if needed.
- `e2e/maestro/*.yaml`, only focused React Native management flow updates/additions.
- `e2e/maestro/_shared/*.yaml`, only if needed to reuse existing React Native launch/setup patterns.
- Tests colocated with changed pure TypeScript helpers, only if new helpers are introduced.
- This task file, only for checklist corrections.

## Forbidden Files

- `android/`.
- `plugins/`.
- `ios/`.
- `app.json`, `app.config.ts`, Gradle files, dependency files, package manager files.
- `docs/adr/`.
- `docs/PRD.md` and `docs/TECHNICAL_DESIGN.md`, unless implementation findings contradict current docs.
- Backend, telemetry, analytics, OpenAI/model API, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/IMPLEMENTATION_PLAN.md`, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/REACT_NATIVE_MANAGEMENT_UI_CLEANUP_AUDIT.md` before editing.
- Use TypeScript and avoid `any`.
- Do not introduce dependencies.
- Keep UI changes small and copy-focused. Avoid broad redesign.
- Treat SQLite as the local source of truth. Do not change storage schema or storage operation semantics.
- Empty states should explain what happened and the next local action, such as creating a template, changing search, refreshing settings/history, or retrying template storage.
- Error states should not imply cloud/network recovery. Storage is local SQLite.
- Preserve local-first privacy: selected text and generated prompts must not leave the device unless the user explicitly copies, shares, saves to history, or hands off the prompt.
- Do not add automatic history writes.
- Do not change native popup selected-text behavior.
- Focused e2e is feasible for at least the empty/search state by using existing Maestro launch and template-management selectors.

## Acceptance Criteria

- [ ] Template storage loading and error states use polished management-surface copy and keep a retry action.
- [ ] The management list empty-storage state clearly explains that no local templates exist and exposes the existing Create template action.
- [ ] The management list search-empty state remains clear and keeps the existing `No managed templates found` copy or updates e2e in the same task.
- [ ] The local draft/template picker empty-source copy no longer implies Android selected-text enters the React Native picker.
- [ ] Settings AI target helper copy no longer says native popup wiring is only future work.
- [ ] History and settings load-error/empty states remain local-first and recoverable.
- [ ] Existing template create, edit, duplicate, delete, favorite, popup-enabled, local prompt preview, copy/share, settings, and history behaviors are not intentionally changed.
- [ ] A focused Maestro flow is added or updated for feasible React Native empty/search state coverage.
- [ ] No native Android, storage schema, dependency, backend, telemetry, model/API execution, auto-submit, or iOS behavior is added.

## Commands To Run

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `git diff --check`
- If an emulator/device with the development build is available: `npm run e2e -- e2e/maestro/template-management-empty-states.yaml`

## Manual Test Checklist

- Launch the React Native app in an Android development build.
- Confirm normal launcher behavior opens the React Native full app, not the native selected-text popup.
- Confirm template loading, storage-error retry, empty storage, and search-empty states are understandable if those states are reachable.
- Confirm Create template is visible from the empty management state if storage has no templates.
- Confirm local prompt drafting still generates a preview from local source text and a selected template.
- Confirm Copy prompt and Share prompt still use the edited generated prompt.
- Confirm settings and history empty/error states remain local-first and do not imply cloud/network behavior.
- Do not claim emulator/device or Maestro validation unless it was actually performed and device/emulator details are recorded.

## Risks

- Copy changes can break Maestro flows if visible text selectors are changed without updating tests.
- Empty-state polish could accidentally remove create/edit/delete/favorite/popup-enabled controls.
- Error copy could incorrectly imply network/cloud recovery despite local SQLite storage.
- Privacy regression if copy suggests automatic saving, sharing, handoff, backend calls, telemetry, or model/API execution.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

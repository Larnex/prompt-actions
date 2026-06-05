# Task 064: Clean Up React Native Selected-Text Debug UI

## Goal

Remove or hide stale React Native selected-text/debug UI so the full app clearly reads as the management surface for templates, history, settings, and local prompt drafts.

## Context

This task belongs to Milestone 17 from `docs/IMPLEMENTATION_PLAN.md`: React Native full-app management UI cleanup implementation. It follows the React Native management cleanup audit in `tasks/059-m15-audit-react-native-management-ui-cleanup.md`, the native popup polish work through `tasks/062-m16-add-native-popup-generated-state-back-navigation.md`, and the related empty/error polish task in `tasks/063-m17-polish-template-management-empty-and-error-states.md`.

The native Kotlin popup is now the selected-text flow. The React Native app remains the full-app management surface for local templates, history, settings, and local prompt drafting. Preserve template management capabilities: create, edit, duplicate, delete, favorite, and enable/disable in popup.

## Scope

### In Scope

- Remove the normal product UI card for the debug-only storage runtime smoke check.
- Remove dead React state, handlers, helper types, and styles that only supported the removed storage runtime smoke card.
- Keep normal template storage initialization, retry, template management, settings, history, local prompt drafting, prompt preview, copy/share, and explicit save-to-history behavior intact.
- Verify visible React Native copy describes Android selected-text as native-popup handled and local source text as a local draft/preview utility.
- Update focused Maestro coverage if removed debug UI or changed visible copy affects existing React Native flows.
- Preserve existing stable `testID`s unless the same task updates affected Maestro flows.

### Out of Scope

- New navigation, tabs, router, or app-shell architecture.
- Removing local prompt drafting, prompt preview, copy/share, or explicit save-to-history behavior.
- Changing template CRUD behavior, settings behavior, history behavior, storage schema, or migrations.
- Native Android/Kotlin, config plugin, Gradle, manifest, or process-text routing changes.
- Backend, cloud sync, telemetry, analytics, OpenAI/model API execution, auto-submit, accessibility automation, iOS behavior, secrets, or local environment changes.
- Dependency changes.

## Allowed Files

- `App.tsx`.
- `src/features/templates/TemplatePicker.tsx`, only if local draft/selected-text copy still needs correction after inspection.
- `src/features/settings/SettingsSection.tsx`, only if AI target/native-popup settings copy still needs correction after inspection.
- `e2e/maestro/template-management-empty-states.yaml`, only if its assertions depend on changed visible copy or removed debug UI.
- Other existing React Native Maestro flows under `e2e/maestro/*.yaml`, only if directly affected by changed visible copy/selectors.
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
- Treat SQLite as the local source of truth. Removing the manual smoke card must not remove app startup initialization or retry paths.
- The storage smoke action is debug UI and should not remain visible in the normal product app.
- Preserve local-first privacy: selected text and generated prompts must not leave the device unless the user explicitly copies, shares, saves to history, or hands off the prompt.
- Do not add automatic history writes.
- Do not change native popup selected-text behavior.
- Focused e2e is feasible by updating/running the existing React Native `template-management-empty-states` Maestro flow if assertions change.

## Acceptance Criteria

- [ ] The React Native full app no longer shows the `Storage runtime smoke` product card or `Run storage smoke` action in normal UI.
- [ ] Dead TypeScript state, handlers, helper types, and styles used only by the removed storage runtime smoke card are removed from `App.tsx`.
- [ ] Template storage still initializes on app launch and the existing template-storage retry path remains available for storage failures.
- [ ] Local prompt drafting, prompt preview, Copy prompt, Share prompt, and explicit Save to history behavior are not intentionally changed.
- [ ] Template management create, edit, duplicate, delete, favorite, and popup-enabled controls are not intentionally changed.
- [ ] Visible React Native copy still explains that Android selected-text actions open the native popup and that local source text is for local drafts/previews.
- [ ] Existing e2e assertions affected by removed debug UI or changed visible copy are updated in the same task.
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
- Confirm the `Storage runtime smoke` card and `Run storage smoke` action are not visible in the normal app UI.
- Confirm template management still lists templates and preserves create/edit/duplicate/delete/favorite/popup-enabled actions.
- Confirm local prompt drafting still generates a preview from local source text and a selected template.
- Confirm Copy prompt and Share prompt still use the edited generated prompt.
- Confirm settings and history remain local-first.
- Do not claim emulator/device or Maestro validation unless it was actually performed and device/emulator details are recorded.

## Risks

- Removing debug UI could accidentally remove storage initialization or retry behavior if cleanup is too broad.
- Copy changes can break Maestro flows if visible text selectors are changed without updating tests.
- Cleanup could accidentally remove local draft, copy/share, or explicit save-to-history behavior that remains useful in the management app.
- Privacy regression if copy suggests automatic saving, sharing, handoff, backend calls, telemetry, or model/API execution.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

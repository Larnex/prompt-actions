# React Native Management UI Cleanup Audit

## Summary

The React Native full app currently functions as a local management and drafting surface while Android `ACTION_PROCESS_TEXT` entry is handled by the native Kotlin popup. The app already states that selected-text actions open the native popup, and it preserves the expected management capabilities: create, edit, duplicate, delete, favorite, enable/disable popup visibility, settings, reset defaults, and local history.

The main cleanup opportunity is not stale native bridge code in React Native; it is product clarity. Some visible full-app sections still read like an MVP/debug shell or duplicate popup-oriented prompt generation controls. Future cleanup should keep useful local prompt drafting/history behavior, but visually separate it from template/history/settings management and remove or quarantine debug-only storage smoke UI.

## Current React Native full-app surfaces

### `App.tsx`

- Top-level shell with heading, subtitle, and stacked cards.
- Initializes local SQLite-backed template, history, and settings storage.
- Renders template management first through `TemplateManagementList`.
- Renders a `Local source text` card used for full-app local prompt drafting.
- Renders `TemplatePicker` for local prompt generation from the local source text.
- Renders a `Storage runtime smoke` card that manually checks template storage initialization/idempotency.
- Renders editable prompt preview with explicit `Copy prompt`, `Share prompt`, and `Save to history` actions.
- Renders settings and history sections.

Management role status: mostly aligned, but the title copy `Android MVP management shell`, the always-visible local prompt generation path, and the debug-only storage smoke card make the full app feel like a development shell rather than a polished management surface.

### `src/features/templates/TemplateManagementList.tsx`

- Dedicated management list with search, counts, create, edit, duplicate, favorite, popup toggle, and delete confirmation.
- Clearly communicates local storage, popup visibility, favorite state, default/user template state, and reorder-as-future-task.

Management role status: aligned. Preserve all actions and `testID`s unless the corresponding Maestro flows are updated.

### `src/features/templates/TemplateEditor.tsx`

- Creates/edits templates locally in shared SQLite.
- Explains `{{selection}}` insertion and warns when it is missing.
- Supports category, favorite, and popup-enabled state.

Management role status: aligned. The selected-text wording is appropriate because template bodies still target selected text in both native popup and local drafts.

### `src/features/templates/TemplatePicker.tsx`

- Lets the user search/filter templates and generate a prompt from local source text.
- Also exposes favorite and popup visibility toggles.
- Empty-source notice says: `Select text from Android or enter local source text in the full app...`.

Management role status: partially aligned. Local prompt drafting is useful and should not be removed in this audit, but this section competes with template management and can be misread as the primary selected-text flow. Future cleanup should relabel it as a local draft/preview utility or make it subordinate to management.

### `src/features/settings/SettingsSection.tsx`

- Manages history saving, reset-default-templates, and AI handoff target toggles.
- Current helper text says AI target toggles are stored for the full app and future native popup wiring, and later says they do not change the native popup yet.

Management role status: stale copy. The technical design says the native popup now reads enabled AI target rows from SQLite when available, so settings copy should be updated in the next cleanup task.

### `src/features/history/HistorySection.tsx`

- Shows explicit local history only after `Save to history` from prompt preview.
- Supports copy, delete, clear, refresh, empty, and error states.
- Explicitly states nothing is saved automatically.

Management role status: aligned. Preserve explicit-save privacy language.

## Stale selected-text/debug/spike candidates

1. `App.tsx` eyebrow: `Android MVP management shell`.
   - Candidate cleanup: rename to a polished product-management label such as `Management app` or remove the MVP wording.

2. `App.tsx` storage card: `Storage runtime smoke` / `Debug-only check for local SQLite template storage` / `Run storage smoke`.
   - Candidate cleanup: remove from the default product UI, or move behind a clearly labeled diagnostics/developer-only section if a future task explicitly keeps diagnostics.
   - Rationale: it is debug UI, not management UI.

3. `TemplatePicker.tsx` notice: `Select text from Android or enter local source text in the full app...`.
   - Candidate cleanup: replace with local-draft wording because Android selected-text actions no longer enter the React Native picker.

4. `SettingsSection.tsx` AI target helper copy.
   - Candidate cleanup: update to say these local settings are used by the full app and read by the native popup when available, with safe fallback if unavailable.

5. `App.tsx` layout priority.
   - Candidate cleanup: keep template management, settings, and history prominent; label the local source/picker/preview path as `Local prompt draft` or `Preview templates locally` rather than presenting it as a selected-text workflow.

No React Native native-module/process-text bridge UI was found. The old selected-text bridge appears already removed per `docs/TECHNICAL_DESIGN.md`.

## Safe cleanup seams for the next task

Recommended next task scope: small copy/layout cleanup only, no behavior changes.

In scope for the next implementation task:

- Rename the top eyebrow/subtitle to emphasize full-app management and local drafts without MVP/debug wording.
- Remove or hide the storage runtime smoke card from the normal product UI, if no current e2e flow depends on it.
- Relabel `Local source text` and `TemplatePicker` helper/empty-source copy as a local draft/preview utility.
- Update `SettingsSection` AI target helper text to match current native popup SQLite read behavior.
- Preserve all storage operations and all user-facing management actions.
- Preserve existing `testID`s unless the task also updates affected Maestro flows.

Out of scope for the next implementation task:

- Replacing navigation or adding a tab/router architecture.
- Removing local prompt drafting, copy/share, or explicit save-to-history behavior.
- Changing template, settings, or history storage schema.
- Changing native popup/Kotlin/config-plugin behavior.
- Adding dependencies, backend, telemetry, model/API execution, AI auto-submit, iOS behavior, or cloud sync.

## Template management capabilities to preserve

Future cleanup must keep these visible and functional:

- List local templates.
- Search managed templates.
- Create template.
- Edit template.
- Duplicate template.
- Delete template with confirmation.
- Favorite/unfavorite template.
- Enable/disable template in native popup.
- Preserve default/user template distinction.
- Preserve `{{selection}}` validation warning in the editor.
- Preserve reset bundled default templates action in settings.

## Maestro impact map

Likely affected React Native flows if copy, section labels, or visible ordering changes:

- `e2e/maestro/_shared/open-template-management.yaml`
  - Depends on `template-management-root` being visible after launch.
  - Keep this `testID` stable.

- `e2e/maestro/template-editor-create-edit.yaml`
  - Depends on `template-management-create-button`, `template-editor-root`, editor field `testID`s, validation copy `Template body is required.`, `Template title is required.`, and visible template titles.
  - Copy-only cleanup should not affect it if validation text is unchanged.

- `e2e/maestro/template-editor-duplicate-delete.yaml`
  - Depends on `template-management-search-input`, duplicate/delete button `testID`s, delete confirmation `testID`, and visible empty copy `No managed templates found`.
  - Do not change those without updating this flow.

- `e2e/maestro/template-reset-defaults.yaml`
  - Depends on template-management selectors, settings selectors, and status copy including `Bundled default templates restored...` and `History saving is disabled...`.
  - Settings helper text can change safely; status/action copy should not change unless the flow is updated.

- `e2e/maestro/history-save-copy-delete-clear.yaml`
  - Depends on `local-source-text-input`, `Generate prompt with Summarize`, `Prompt preview`, `prompt-preview-save-history-button`, history selectors, and history status copy.
  - If local draft sections are renamed or reordered, preserve these selectors or update this flow in the same task.

- `e2e/maestro/template-editor-popup-sync.yaml`
  - Native popup assertion flow; unaffected by React Native management copy unless the create/edit prerequisite flow changes.

- `e2e/maestro/process-text-*.yaml`
  - Native popup flows; should be unaffected by React Native cleanup.

## Recommended validation for the next cleanup task

Run after React Native TypeScript/UI copy changes:

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `git diff --check`

Run focused Maestro only if selectors, visible flow copy, or section ordering used by e2e changes:

- `npm run e2e -- e2e/maestro/template-editor-create-edit.yaml`
- `npm run e2e -- e2e/maestro/template-editor-duplicate-delete.yaml`
- `npm run e2e -- e2e/maestro/history-save-copy-delete-clear.yaml`
- `npm run e2e -- e2e/maestro/template-reset-defaults.yaml`

Manual Android selected-text validation is not required for React Native copy-only cleanup unless native popup routing, app launch behavior, storage, or handoff behavior changes. Do not claim manual device/emulator validation unless it is actually run.

## Privacy and guardrails

- Selected text and generated prompts must stay local unless the user explicitly copies, shares, saves to history, or hands off the prompt.
- Do not introduce automatic history writes from native popup, app launch, template selection, copy, share, or AI target selection.
- Do not add backend, telemetry, analytics, cloud sync, OpenAI/model API execution, AI app auto-submit, accessibility automation, or undocumented deep-link dependency.
- Do not remove copy/share fallbacks from either the native popup or local React Native draft preview.
- Do not remove management controls to simplify UI unless a task explicitly replaces them with an equivalent management path.

## Recommended next task

Create and implement `tasks/060-m15-clean-up-react-native-selected-text-debug-ui.md` with a narrow scope:

- Update `App.tsx`, `TemplatePicker.tsx`, and `SettingsSection.tsx` copy so the full app reads as template/history/settings management plus local prompt preview.
- Remove or hide the `Storage runtime smoke` card from normal product UI while leaving storage initialization code and tests untouched unless dead code can be safely removed in scope.
- Preserve management functionality and stable e2e selectors.
- Run TypeScript, lint, unit tests, and focused Maestro only if selectors/flow copy change.

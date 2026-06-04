# Implementation Plan: Android Native Contextual Prompt Popup

## 1. Objective

Build an Android-first app that turns selected text from other Android apps into reusable AI-ready prompts through a fast native Kotlin contextual popup.

Target product flow:

```text
Selected text
→ Android ACTION_PROCESS_TEXT menu action
→ native Kotlin dialog-style popup
→ template picker
→ generated prompt
→ AI-focused handoff picker / copy / share fallback
```

React Native remains the full app surface for template management, history, settings, onboarding, and portfolio polish.

## 2. Current Status

The repository is no longer empty. The completed foundation includes:

- Expo development-build Android app.
- TypeScript React Native app shell.
- Native Android project under `android/`.
- `ACTION_PROCESS_TEXT` spike through `MainActivity`.
- Native-to-React-Native handoff module.
- Local TypeScript default templates.
- `{{selection}}` interpolation.
- Vitest unit tests for template logic.
- Grouped template picker.
- Template search.
- In-memory favorites.
- Editable prompt preview.
- React Native copy/share actions.
- Native popup ADR: `docs/adr/2026-06-04-use-native-kotlin-contextual-popup.md`.

The old selected-text flow opened the React Native shell. The product pivot requires the selected-text flow to open a native Kotlin dialog-style popup instead.

## 3. Completed Milestones To Preserve

### Completed Milestone 0: Project Foundation

Status: completed.

Preserve:

- npm package manager and `package-lock.json`.
- Expo development-build setup.
- Android-only `app.json` platform scope.
- TypeScript strict setup.
- ESLint setup.
- Vitest setup.
- Scripts:
  - `npm run start`
  - `npm run android`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run test`

### Completed Milestone 1: Android Process Text Spike

Status: completed as a spike.

Preserve:

- Knowledge that Android `ACTION_PROCESS_TEXT` works for this app.
- Manifest/process-text implementation details as reference.
- Native parsing of `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY`.
- Manual validation record for the original spike.

Refactor later:

- Move selected-text entry away from full React Native `MainActivity` and toward a dedicated Kotlin popup Activity.

### Completed Milestone 2: Static Templates and Template Engine

Status: completed in TypeScript.

Preserve:

- Template model.
- Default templates.
- PRD categories.
- `{{selection}}` interpolation behavior.
- Unit tests.

Refactor later:

- Add equivalent Kotlin rendering for the native popup.
- Decide shared template storage so Kotlin and React Native use the same enabled templates.

### Completed Milestone 3: React Native Template Picker and Prompt Preview

Status: completed as old full-app flow.

Preserve:

- Grouping logic.
- Search logic.
- In-memory favorites as UI prototype.
- Editable preview behavior.
- Copy/share behavior as useful reference.

Refactor later:

- React Native should become management/full-app UI, not the primary selected-text popup.

## 4. Superseded Work

### Superseded: Old Copy/Share/Manual ChatGPT Handoff Task

Old task:

- `tasks/009-add-copy-and-share-prompt-handoff-actions.md`

Status:

- The React Native copy/share implementation is still useful and should be preserved as completed app-shell work.
- The old milestone direction is superseded as the selected-text MVP handoff model.

Reason:

- `docs/CHANGE_REQUEST_001_NATIVE_CONTEXTUAL_POPUP.md` changes the target UX from React Native full-app handoff to native contextual popup handoff.
- Copy/share must now be implemented inside the Kotlin popup for the selected-text flow.
- Manual ChatGPT/open-app behavior must become part of a native AI-focused handoff picker with fallback layers.

Do not remove the React Native implementation just to satisfy the pivot. Refactor only when a task explicitly calls for it.

## 5. Updated Architecture Direction

### Native Kotlin Contextual Popup

Primary selected-text flow.

Responsibilities:

- Receive `ACTION_PROCESS_TEXT`.
- Parse selected text.
- Open a dialog-style Activity.
- Show enabled templates.
- Generate prompt with `{{selection}}`.
- Copy prompt.
- Share prompt.
- Show AI-focused target picker.
- Attempt safe AI handoff with fallbacks.

### React Native Full App

Management and configuration layer.

Responsibilities:

- Template CRUD.
- Favorite templates.
- Enable/disable templates in popup.
- Reorder templates.
- History UI.
- Settings.
- AI handoff target settings.

### Shared Local Storage

Future bridge between both layers.

Responsibilities:

- Store templates.
- Store popup-enabled state.
- Store template order/favorites.
- Store AI target settings.
- Store history if enabled.

Storage choice must be documented before implementation.

## 6. New Milestones From Current Step Onward

### Milestone 4: Native Contextual Popup Spike

Goal:

Replace the selected-text full-app launch experience with a lightweight Kotlin dialog-style popup through small, independently validated native tasks.

Acceptance criteria:

- A Kotlin dialog-style Activity exists for process-text popup behavior.
- The process-text menu still shows one `Prompt Actions` entry.
- Tapping `Prompt Actions` opens the native popup, not the React Native debug shell.
- Popup receives selected text from `Intent.EXTRA_PROCESS_TEXT`.
- Popup handles empty/missing selected text safely.
- Popup handles long selected text without breaking layout.
- Popup shows at least three hardcoded templates.
- Tapping a template generates a prompt using `{{selection}}`.
- Normal launcher startup still opens the React Native app.
- No backend, telemetry, OpenAI API, cloud sync, or auto-submit behavior is added.

Recommended task cards:

1. `tasks/010-add-process-text-popup-activity-shell.md`
   - Add a minimal Kotlin popup Activity shell only.
   - Do not route `ACTION_PROCESS_TEXT` away from `MainActivity` yet.
   - Do not add templates, prompt generation, copy/share, AI handoff, or shared storage.
2. `tasks/011-route-process-text-to-popup-activity.md`
   - Move the `ACTION_PROCESS_TEXT` intent filter from `MainActivity` to the popup Activity.
   - Validate selected text opens the popup while app icon launch still opens React Native `MainActivity`.
   - Confirm launcher open does not show stale selected text.
3. `tasks/012-add-popup-dialog-theme-and-dismiss-behavior.md`
   - Add dialog-style theme/window behavior, back behavior, and safe dismiss behavior.
4. `tasks/013-handle-empty-and-long-selected-text-states.md`
   - Handle missing, whitespace-only, and long selected text in the popup.
5. `tasks/014-add-native-popup-hardcoded-template-list.md`
   - Add UI-only hardcoded template choices without full handoff logic.
6. `tasks/015-add-kotlin-selection-template-rendering.md`
   - Add Kotlin `{{selection}}` rendering and focused validation.

### Milestone 5: Native Copy and Share Fallbacks

Goal:

Make generated prompts usable from the native popup without relying on the React Native shell.

Acceptance criteria:

- Native popup has a copy action.
- Copy uses the generated prompt.
- Native popup has a More apps/share action.
- Share sends the generated prompt through Android share intent.
- Empty generated prompt is guarded.
- Failure cases show local feedback and do not crash.
- React Native copy/share remains available in the full app but is no longer the selected-text MVP handoff path.

Recommended task cards:

7. `tasks/016-add-native-popup-copy-action.md`
8. `tasks/017-add-native-popup-share-more-apps-action.md`

### Milestone 6: Native AI Target Picker and Layered Handoff

Goal:

Add AI-focused handoff options while keeping robust copy/share fallbacks.

Acceptance criteria:

- Popup shows an AI-focused picker with options such as:
  - Send to ChatGPT
  - Send to Claude
  - Send to Gemini
  - Copy prompt
  - More apps
- AI target picker UI can be implemented before target-specific handoff logic.
- Direct target handoff uses documented Android intents where possible.
- If target-specific handoff is unavailable, prompt is copied and target app is opened when possible.
- If target app is unavailable, user can use More apps/share fallback.
- If share fallback fails, prompt can still be copied.
- The app never auto-submits the prompt.
- The app does not rely on undocumented deep links as a core requirement.

Recommended task cards:

9. `tasks/018-add-ai-target-picker-ui-only.md`
10. `tasks/019-add-chatgpt-copy-open-fallback-handoff.md`
    - Include package visibility, missing-package handling, and safe fallback behavior.
11. `tasks/020-document-native-popup-manual-test-results.md`

### Milestone 7: Shared Template Access

Goal:

Connect the native popup and React Native full app to the same local template source, after the native popup and basic handoff flow are proven.

Acceptance criteria:

- Storage choice is documented in an ADR or technical-design update.
- Storage can be read by Kotlin popup.
- Storage can be read/written by React Native full app.
- Default templates can be seeded locally.
- Popup reads enabled templates from shared storage.
- React Native can enable/disable templates for popup.
- Template order/favorites are persisted if implemented.
- No selected text is uploaded or synced.

Recommended task cards:

12. `tasks/021-decide-shared-local-storage.md`
    - Make this an ADR-level storage decision before adding storage dependencies or implementation.
13. `tasks/022-implement-shared-template-storage-foundation.md`
14. `tasks/023-connect-native-popup-to-shared-templates.md`
15. `tasks/024-connect-react-native-template-management-to-shared-storage.md`

### Milestone 8: Full Template Management

Goal:

Turn the React Native app into the management surface for user templates.

Acceptance criteria:

- User can create templates.
- User can edit templates.
- User can duplicate templates.
- User can delete templates.
- User can favorite templates.
- User can enable/disable templates for popup.
- User is warned when a template body does not include `{{selection}}`.
- Templates persist locally.
- Native popup reflects enabled template changes.

Recommended task cards:

16. `tasks/025-add-template-management-list.md`
17. `tasks/026-add-template-editor.md`
18. `tasks/027-add-template-duplicate-delete-enable-favorite-actions.md`
19. `tasks/028-validate-native-popup-template-sync.md`

### Milestone 9: Local History and Settings

Goal:

Add daily-use features while preserving local-first privacy.

Acceptance criteria:

- Generated prompts can be saved locally when history is enabled.
- User can view history in React Native full app.
- User can copy previous prompts.
- User can delete one history entry.
- User can clear all history.
- User can configure enabled AI handoff targets.
- User can reset default templates.

Recommended task cards:

20. `tasks/029-add-local-history-storage.md`
21. `tasks/030-add-history-screen.md`
22. `tasks/031-add-settings-for-history-and-ai-targets.md`
23. `tasks/032-add-reset-default-templates-action.md`

### Milestone 10: Portfolio Documentation and Release Readiness

Goal:

Make the project understandable and demonstrable.

Acceptance criteria:

- README explains the product flow.
- README explains hybrid architecture.
- README explains native Android integration.
- README explains local-first privacy stance.
- Manual test checklist includes results.
- Known limitations are documented.
- Demo notes or demo video plan exists.

Recommended task cards:

24. `tasks/033-add-readme-architecture-and-setup.md`
25. `tasks/034-add-manual-test-results.md`
26. `tasks/035-add-demo-notes-and-known-limitations.md`

## 7. Validation Strategy

For every implementation task:

- Run the smallest relevant checks.
- Use `npm run typecheck` for TypeScript changes.
- Use `npm run lint` for lintable code changes.
- Use `npm run test` for pure TypeScript logic changes.
- For native Android changes, prefer `cd android && ./gradlew :app:assembleDebug` when feasible.
- Use `npm run android` when the task requires installing/running the app on an emulator or device.
- Do not claim manual Android validation unless actually performed on emulator/device.

Native popup validation must use an Android emulator or physical device. Expo Go is not sufficient.

Manual selected-text test apps should include, where available:

- Chrome
- Gmail
- Telegram
- Google Keep
- Google Docs
- PDF reader
- Reddit app or browser

Native popup manual validation should explicitly cover:

- selected-text menu entry still appears
- process-text routes to popup Activity
- normal launcher still opens React Native app
- cold start
- already-running behavior where relevant
- empty selected text
- long selected text
- generated prompt correctness
- copy/share fallback behavior
- no auto-submit and no automatic network submission

## 8. Privacy Rules

Selected text must remain local unless the user explicitly copies, shares, or hands it off to another app.

Never add without explicit task scope:

- backend
- telemetry
- analytics
- cloud sync
- OpenAI API calls
- model execution
- accessibility automation
- auto-submit into ChatGPT or another AI app

## 9. Stop Conditions

Stop and reassess if:

- The native popup cannot receive `ACTION_PROCESS_TEXT` reliably.
- Android selected-text entry only works by launching the full React Native app.
- ChatGPT handoff requires undocumented deep links as the only working path.
- Shared storage cannot be safely accessed by both Kotlin and React Native.
- Native changes become unreproducible after Expo prebuild/regeneration.
- A task requires backend, telemetry, cloud sync, iOS, OpenAI API execution, or direct automation.
- Manual Android validation is required but no emulator/device is available.

## 10. Documentation Follow-Up

Documentation status:

- Native popup ADR has already been created: `docs/adr/2026-06-04-use-native-kotlin-contextual-popup.md`.
- The old `docs/adr/2026-06-03-use-mainactivity-for-android-process-text-entry.md` is superseded for the target selected-text UX, but remains useful historical context for the completed spike.

Recommended documentation updates during future tasks:

- Keep `docs/TECHNICAL_DESIGN.md` updated when choosing shared storage.
- Keep task cards small and scoped to one implementation session.
- Record manual Android test results whenever native popup behavior changes.

# Implementation Plan: Post-MVP Native Popup Polish

## 1. Objective

Move Prompt Actions from completed MVP functionality into a focused polish/refactor stage.

Primary product target:

```text
Selected text
→ Android context menu: Prompt Actions
→ native Kotlin popup
→ compact template picker
→ generated prompt / AI target picker
→ Copy Prompt / Share / AI handoff
```

The next stage should make the native popup feel like a polished contextual Android utility while keeping the app local-first, Android-first, and safe.

Reference UX:

- `docs/NATIVE_POPUP_UX_SPEC.md`
- `docs/assets/native-popup-template-picker-design.png`

The React Native full app remains the management surface for templates, settings, history, and release/demo documentation.

## 2. Assumptions

These assumptions are based on repository files, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, existing task cards, and current project structure.

- The project is an Expo development-build React Native app with native Android files checked in.
- Expo Go is not a valid runtime for the selected-text/native-popup flow.
- Native Android selected-text entry is routed through `ACTION_PROCESS_TEXT`.
- The dedicated native popup Activity is `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`.
- Shared local storage uses SQLite through `expo-sqlite` on React Native and direct Android SQLite reads from Kotlin.
- Existing tasks currently run through `tasks/042-m10-add-native-android-config-plugin-reproducibility.md`; new task cards should start at `tasks/043-*`.
- Current docs indicate the MVP flow exists, but every new polish task must still validate its own touched behavior.
- ADR statuses for completed/superseded decisions must stay accurate before implementation tasks proceed.
- The new visual popup design is the target for polish, not a requirement to exactly match every pixel in the first implementation task.

## 3. Non-goals

Do not include these unless a future task explicitly changes scope:

- iOS support.
- Backend services.
- User accounts.
- Cloud sync.
- OpenAI/API execution.
- Analytics, telemetry, or crash reporting additions.
- Accessibility automation.
- Auto-submit into ChatGPT, Claude, Gemini, or any AI app.
- Undocumented AI-app deep links as a core requirement.
- Dynamic Android OS-level menu entries for every template.
- Replacing the native popup with a React Native selected-text screen.
- Large visual redesign of the full React Native app before the native popup polish path is stable.

## 4. Technical risks

### Native popup complexity

`ProcessTextPopupActivity.kt` can become too large if UI construction, selected-text parsing, template loading, template rendering, AI-target detection, and handoff actions all live in one Activity.

Mitigation:

- Start polish with a refactor/audit task before visual changes.
- Extract small Kotlin helpers only when they reduce risk and keep native changes isolated.

### Android process-text variability

Not every Android app exposes `ACTION_PROCESS_TEXT` actions, and behavior varies by source app and Android version.

Mitigation:

- Keep manual testing source-app-specific.
- Document apps where Prompt Actions does and does not appear.
- Do not treat missing process-text exposure in one app as app failure if Android/source app does not expose it.

### AI handoff reliability

AI apps may not accept prefilled text consistently through documented Android intents.

Mitigation:

- Treat direct AI handoff as an optimization.
- Always keep Copy Prompt and Share available.
- Never auto-submit.

### Shared storage mismatch

Docs mention older storage options, while current technical design and ADR use SQLite.

Conflict resolution:

- Use SQLite as the current implementation direction because `docs/TECHNICAL_DESIGN.md`, `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`, and repository dependencies already reflect it.

### Native reproducibility under Expo prebuild

Native Android files can be overwritten by regeneration unless reproducibility is documented and maintained.

Mitigation:

- Preserve config-plugin/reproducibility work from tasks 041/042.
- Validate native changes against Gradle and, when relevant, prebuild/reproducibility docs.

### Visual polish can accidentally change product behavior

Design implementation may break existing privacy, storage, or handoff guarantees.

Mitigation:

- Keep visual tasks scoped.
- Run native build checks after Kotlin changes.
- Re-run selected-text manual checks for each behavior-changing popup task.

## 5. Milestones

### Milestone 11: Setup, audit, and native-popup refactor safety

Goal:

Prepare the codebase for native popup polish without changing user-visible behavior first.

Acceptance criteria:

- Stale ADR statuses and completed/superseded task references are corrected before implementation work.
- A baseline validation pass records the current post-MVP state before refactor.
- A refactor audit exists for native popup responsibilities.
- Current popup states and handoff paths are documented.
- Any stale process-text code is classified as keep/remove/defer before deletion.
- Small refactors preserve current behavior.
- Native build still succeeds after refactor-only changes.

Recommended task cards:

- `tasks/043-sync-post-mvp-docs-and-adr-statuses.md`
- `tasks/044-run-post-mvp-baseline-validation.md`
- `tasks/045-audit-native-popup-polish-and-refactor-scope.md`
- `tasks/046-refactor-native-popup-state-and-helpers.md`
- `tasks/047-clean-up-stale-process-text-spike-code.md`

### Milestone 12: Native popup template-picker visual polish

Goal:

Move the first popup state toward the saved design.

Acceptance criteria:

- Popup header matches the intended product hierarchy: icon, `Prompt Actions`, subtitle.
- Selected text preview is visually distinct, bounded, and scrollable for long text.
- Template list is compact with title, short description, icon/visual affordance, and trailing chevron.
- `Manage templates` is available as a bottom action.
- `Manage templates` opens the React Native full app without showing stale selected text unless a task explicitly scopes that behavior.
- Empty selected-text state remains safe.
- Normal launcher still opens the React Native app.

Recommended task cards:

- `tasks/048-add-native-popup-design-system-constants.md`
- `tasks/049-polish-native-popup-header-and-selected-text-card.md`
- `tasks/050-add-compact-native-template-list-rows.md`
- `tasks/051-add-manage-templates-button-from-popup.md`

### Milestone 13: Generated prompt and handoff state polish

Goal:

Make the second popup state clear after template selection.

Acceptance criteria:

- Selecting a template transitions to a generated-prompt/handoff state.
- Generated prompt preview is bounded, scrollable, and uses the full generated prompt.
- Installed/enabled AI targets are displayed as explicit user actions.
- `Copy Prompt` and `Share` are pinned or visually stable as bottom actions.
- Copy/share/handoff are guarded for empty prompts.
- The user can navigate back to template selection or dismiss safely.

Recommended task cards:

- `tasks/052-polish-native-generated-prompt-preview-state.md`
- `tasks/053-polish-native-ai-target-picker-state.md`
- `tasks/054-polish-native-copy-share-bottom-actions.md`
- `tasks/055-add-popup-state-back-navigation-behavior.md`

### Milestone 14: Native popup settings/storage integration polish

Goal:

Align native popup behavior with existing React Native settings without adding new infrastructure.

Acceptance criteria:

- Native popup reads enabled AI target settings from existing local SQLite settings if available.
- Popup safely falls back to default target detection when settings are unavailable or corrupt.
- Template order and popup-enabled template state are respected.
- No automatic history write is added from native popup unless a separate explicit task decides it.
- Storage read failures never crash the popup.

Recommended task cards:

- `tasks/056-read-ai-target-settings-in-native-popup.md`
- `tasks/057-validate-template-order-in-native-popup.md`
- `tasks/058-harden-native-popup-storage-fallbacks.md`

### Milestone 15: React Native full-app cleanup for management role

Goal:

Make the React Native app clearly feel like the management surface rather than the primary selected-text flow.

Acceptance criteria:

- Full app labels and sections explain template management, history, and settings clearly.
- Old selected-text debug/spike UI is removed or clearly separated from product UI.
- Template management remains functional: create, edit, duplicate, delete, favorite, enable in popup.
- Existing TypeScript tests continue to pass.
- Maestro flows are updated only when selectors or product UI changed.

Recommended task cards:

- `tasks/059-audit-react-native-management-ui-cleanup.md`
- `tasks/060-clean-up-react-native-selected-text-debug-ui.md`
- `tasks/061-polish-template-management-empty-and-error-states.md`
- `tasks/062-update-maestro-flows-after-management-ui-cleanup.md`

### Milestone 16: Native popup manual validation and demo readiness

Goal:

Prove the polished flow works on a real Android runtime and is presentable as a portfolio project.

Acceptance criteria:

- Manual test results are updated with device/emulator, Android version, source apps, and pass/fail notes.
- Native popup screenshots or demo notes reflect the polished design.
- README/release docs explain the native popup architecture, privacy stance, and AI handoff limitations.
- Known limitations are explicit.
- No unvalidated manual claims are added.

Recommended task cards:

- `tasks/063-update-native-popup-manual-test-results.md`
- `tasks/064-add-polished-popup-demo-notes-and-screenshots.md`
- `tasks/065-update-readme-for-post-mvp-polished-flow.md`
- `tasks/066-final-release-readiness-pass.md`

## 6. Recommended task order

1. `tasks/043-sync-post-mvp-docs-and-adr-statuses.md`
   - First task because stale docs and superseded decisions must be corrected before implementation work.
   - Docs-only; no product code changes.
2. `tasks/044-run-post-mvp-baseline-validation.md`
   - Capture the current build/test state before refactor.
   - Include config-plugin/prebuild-config validation because native reproducibility is part of the repo state.
3. `tasks/045-audit-native-popup-polish-and-refactor-scope.md`
   - Audit before editing Kotlin UI.
   - Output should identify safe extraction points in `ProcessTextPopupActivity.kt`, stale spike code disposition, plugin template drift risk, and exact validation needed.
4. `tasks/046-refactor-native-popup-state-and-helpers.md`
   - Refactor before UI polish so later visual changes are smaller.
5. `tasks/047-clean-up-stale-process-text-spike-code.md`
   - Only run after the audit identifies exactly what is safe to remove or quarantine.
6. `tasks/048-add-native-popup-design-system-constants.md`
   - Introduce local native constants for spacing, colors, typography-like sizes, and row dimensions.
7. `tasks/049-polish-native-popup-header-and-selected-text-card.md`
8. `tasks/050-add-compact-native-template-list-rows.md`
9. `tasks/051-add-manage-templates-button-from-popup.md`
10. `tasks/052-polish-native-generated-prompt-preview-state.md`
11. `tasks/053-polish-native-ai-target-picker-state.md`
12. `tasks/054-polish-native-copy-share-bottom-actions.md`
13. `tasks/055-add-popup-state-back-navigation-behavior.md`
14. `tasks/056-read-ai-target-settings-in-native-popup.md`
15. `tasks/057-validate-template-order-in-native-popup.md`
16. `tasks/058-harden-native-popup-storage-fallbacks.md`
17. `tasks/059-audit-react-native-management-ui-cleanup.md`
18. `tasks/060-clean-up-react-native-selected-text-debug-ui.md`
19. `tasks/061-polish-template-management-empty-and-error-states.md`
20. `tasks/062-update-maestro-flows-after-management-ui-cleanup.md`
21. `tasks/063-update-native-popup-manual-test-results.md`
22. `tasks/064-add-polished-popup-demo-notes-and-screenshots.md`
23. `tasks/065-update-readme-for-post-mvp-polished-flow.md`
24. `tasks/066-final-release-readiness-pass.md`

## 7. Validation strategy

Use the smallest relevant check for each task.

### Documentation-only tasks

- No code checks required.
- Verify links point to existing files.
- Verify task cards have concrete acceptance criteria.

### Baseline validation before refactor

Before the first Kotlin refactor, record a baseline using:

```text
npx expo config --type prebuild
cd android && ./gradlew :app:assembleDebug
npm run typecheck
npm run lint
npm run test
```

If any command cannot run, record why and do not claim it passed.

### Kotlin/native Android changes

Run when feasible:

```text
cd android && ./gradlew :app:assembleDebug
```

Also validate:

- `AndroidManifest.xml` still routes `ACTION_PROCESS_TEXT` to the popup Activity.
- App icon launch still opens `MainActivity` / React Native full app.
- Native source changes are mirrored in `plugins/android/*` templates when reproducibility requires it.
- `npx expo config --type prebuild` still loads the local config plugin after plugin-affecting changes.
- No broad new Android permissions are added.
- No selected text is transmitted automatically.

### TypeScript/React Native changes

Run relevant scripts from `package.json`:

```text
npm run typecheck
npm run lint
npm run test
```

For Maestro changes:

```text
npm run e2e -- <flow-file>
```

Native popup Maestro flows require a preceding local `adb shell am start` process-text intent setup as documented in the e2e README/flows.

### Storage-related changes

Validate:

- Fresh install / empty database fallback.
- Existing database with default templates.
- Existing database with user-created templates.
- Corrupt/missing expected rows where feasible.
- Popup-enabled template filtering.
- No silent history write unless explicitly scoped.

## 8. Manual testing strategy

Manual Android validation is required for behavior-changing native popup tasks. Do not claim it passed unless it was actually run on emulator/device.

Record results in `docs/MANUAL_TEST_RESULTS.md` with:

- Date.
- Device/emulator name.
- Android version/API level.
- Build type.
- Source app tested.
- Selected text used.
- Expected result.
- Actual result.
- Pass/fail.
- Notes/screenshots if useful.

### Core manual scenarios

- App icon launch opens React Native full app.
- Supported source app exposes `Prompt Actions` in selected-text context menu.
- Tapping `Prompt Actions` opens native popup, not React Native shell.
- Empty/whitespace-only selected text is safe.
- Long selected text scrolls and does not hide actions.
- Template selection generates correct prompt.
- Generated prompt preview scrolls when long.
- Back behavior works from handoff state and template-picker state.
- Outside-tap/back dismissal remains safe if supported by theme.
- `Manage templates` opens the full React Native app.
- Copy Prompt copies the full generated prompt.
- Share opens Android chooser with the full generated prompt.
- AI target handoff uses safe fallback and never auto-submits.

### Suggested source apps

Use available apps from this list and record which ones expose process-text actions:

- Chrome.
- Firefox.
- Samsung Internet / Brave / Edge if available.
- Plain text editor / notes app.
- Gmail.
- Google Keep.
- Google Docs.
- PDF reader.
- Reddit app or browser.

It is acceptable for some apps not to expose `ACTION_PROCESS_TEXT`; document that as source-app behavior.

## 9. Stop conditions

Stop and reassess before continuing if:

- `ACTION_PROCESS_TEXT` no longer routes to the native popup.
- Normal app launch no longer opens the React Native full app.
- Native popup requires React Native bridge startup for the selected-text flow.
- Copy/share/handoff can act on stale or wrong selected text.
- Selected text is sent to any backend, telemetry, model API, or third party without explicit user action.
- AI handoff requires undocumented deep links as the only working path.
- Gradle native build fails and the cause is not isolated.
- Shared SQLite cannot be read safely by both Kotlin and React Native after changes.
- Expo prebuild/native regeneration would erase required native changes and no reproducibility path exists.
- Manual Android validation is required but no emulator/device is available.

## 10. Portfolio/documentation requirements

For this polish stage to be portfolio-ready:

- README should explain:
  - selected-text Android entry
  - native Kotlin popup
  - React Native management app
  - local-first privacy stance
  - copy/share/AI handoff fallback strategy
  - known Android source-app limitations
- `docs/NATIVE_POPUP_UX_SPEC.md` should remain the visual/behavior source for popup polish.
- `docs/MANUAL_TEST_RESULTS.md` should include updated polished-popup validation.
- `docs/TECHNICAL_DESIGN.md` should stay aligned with actual native architecture and storage behavior.
- ADRs should be added only for durable architecture decisions, not routine visual changes.
- Demo notes should show the end-to-end flow:

```text
select text → Prompt Actions → choose template → choose handoff/copy/share
```

- Known limitations should explicitly include:
  - source-app process-text variability
  - AI app prefill limitations
  - Android-only scope
  - no auto-submit / no AI API execution

## Current active planning status

This plan supersedes the older MVP milestone sequence inside this file for future work. Historical task cards `003` through `042` remain useful context and should not be deleted just because the project has moved into polish.

The safest next move is `tasks/043-sync-post-mvp-docs-and-adr-statuses.md`, followed by a baseline validation task, before editing Kotlin UI code.

# Implementation Plan: Android Selected-Text Prompt App

## 1. Objective

Build an Android-first React Native app that turns selected text from other Android apps into reusable ChatGPT-ready prompts.

The MVP must first prove the Android selected-text entry path:

Selected text → Android `ACTION_PROCESS_TEXT` menu action → Prompt Actions opens → selected text is displayed in the app.

After that spike works, implement local templates, prompt generation, preview/edit, copy/share/manual Open ChatGPT handoff, local template management, and local history.

## 2. Assumptions

- The repository is currently mostly empty: no `package.json`, no Expo/React Native app, no `android/` directory, no TypeScript config, and no test/lint setup were found.
- `docs/PRD.md` is the source of product scope.
- `docs/TECHNICAL_DESIGN.md` does not currently exist and should be created before native Android handoff implementation.
- `tasks/000-initialize-expo-development-build-foundation.md` exists as the first implementation task card.
- ADR `docs/adr/2026-06-03-use-expo-development-build-android-mvp.md` proposes Expo development build for the Android MVP.
- Expo Go is not a valid validation target for the Android process-text integration because native Android manifest/activity behavior is required.
- The safest MVP interpretation is Android-only, local-first, no backend, no accounts, no cloud sync, no analytics/telemetry, and no OpenAI API execution.

## 3. Non-goals

- iOS support.
- Backend services.
- User accounts.
- Cloud sync.
- OpenAI API calls or direct model execution.
- Analytics or telemetry.
- Direct ChatGPT automation, auto-submit, or undocumented deep-link dependency.
- Public prompt marketplace.
- Dynamic Android menu entries for every template.
- UI polish before the Android selected-text spike is proven.

## 4. Technical risks

- Android `ACTION_PROCESS_TEXT` availability varies by source app and Android implementation.
- Expo development builds require native build setup; Expo Go cannot validate the core native behavior.
- Native Android changes may be lost or become hard to reproduce if prebuild/config-plugin decisions are not documented.
- Passing process-text intent data into React Native may require careful handling for cold start and already-running app cases.
- ChatGPT handoff is unreliable if it depends on undocumented deep links; copy/share/open must remain the stable, user-mediated handoff path.
- Long selected text may create layout, performance, clipboard, or share edge cases.
- Adding storage/state libraries too early may create churn before the selected-text entry point is proven.
- Package manager inconsistency can create avoidable setup friction if more than one lockfile appears.
- Local storage choice may affect architecture and should be documented before persistence work begins.

## 5. Milestones

### Milestone 0: Project foundation, task cards, and debug tooling

Goal: Create a minimal Expo TypeScript development-build project that can support Android native integration.

Acceptance criteria:

- First task card exists under `tasks/` before implementation begins.
- One package manager is chosen and represented by exactly one lockfile.
- `package.json` exists with scripts for starting, Android development, typecheck, and lint where feasible.
- Expo/React Native TypeScript app structure exists.
- Android development-build workflow is documented enough for the first native spike.
- Minimal app renders a simple screen.
- No product template CRUD, backend, cloud, API, telemetry, or iOS work is added.

### Milestone 1: Android Process Text Spike

Goal: Prove selected text can enter the app from Android contextual menu.

Acceptance criteria:

- `docs/TECHNICAL_DESIGN.md` describes the Android process-text handoff before native implementation.
- Android manifest/activity setup supports `ACTION_PROCESS_TEXT` for `text/plain`.
- App appears in supported Android selected-text menus.
- Tapping the action opens Prompt Actions.
- Selected text is displayed in the app.
- Empty/missing text is handled gracefully.
- Cold start and already-running app behavior are checked.
- Native Android changes are documented.
- Manual validation is performed on an Android emulator or device, or the blocker is documented.
- Privacy is verified: selected text is not sent over the network and no analytics/telemetry is added.

### Milestone 2: Static templates and template engine

Goal: Generate prompts from selected text using local hardcoded templates.

Acceptance criteria:

- Default templates exist in local TypeScript data.
- Templates are grouped by PRD categories.
- User can choose a template from a simple grouped list.
- Template search and favorites are added after the simple picker works.
- `{{selection}}` interpolation works and preserves line breaks.
- A small unit-test target validates template interpolation behavior once test tooling exists.
- Missing selected text has a clear empty state.
- Selected text remains local unless the user explicitly copies or shares generated output.

### Milestone 3: Prompt preview and handoff

Goal: Make generated prompts usable without direct ChatGPT automation.

Acceptance criteria:

- Generated prompt is shown before handoff.
- User can edit the generated prompt.
- Copy action copies the full prompt.
- Share action sends the full prompt to Android share sheet.
- Open ChatGPT action stays simple and user-mediated: open the app/package if reliable, or rely on stable copy/share behavior.
- No undocumented deep-link behavior is required.
- Long prompts remain editable and usable.

### Milestone 4: Local template management

Goal: Allow user-created templates after the core selected-text flow works.

Acceptance criteria:

- User can create, edit, duplicate, delete, and favorite templates.
- Template title and body are required.
- App warns when a template body does not include `{{selection}}`.
- Templates persist locally.
- Local storage choice is documented in `docs/TECHNICAL_DESIGN.md` or an ADR if it has architectural impact.
- Default templates can remain available.

### Milestone 5: Local history and settings

Goal: Add local reuse and basic user controls.

Acceptance criteria:

- Generated prompts can be saved locally when history is enabled.
- User can view recent prompt history.
- User can copy a previous prompt.
- User can delete one history entry.
- User can clear all history.
- Settings include history enabled/disabled and reset default templates if implemented.
- History remains local-only.

### Milestone 6: Portfolio documentation and release readiness

Goal: Make the project understandable and demonstrable.

Acceptance criteria:

- README explains product flow, architecture, local-first privacy stance, and Android native integration.
- Manual test checklist is complete and includes results.
- Known limitations are documented.
- Demo instructions or demo video notes are included.

## 6. Recommended task order

1. Create task card for project foundation.
2. Initialize Expo TypeScript development-build foundation.
3. Choose package manager and add baseline scripts.
4. Add debug tooling and minimal validation commands.
5. Create `docs/TECHNICAL_DESIGN.md` for Android process-text handoff.
6. Add minimal app shell with selected-text/debug display.
7. Implement Android `ACTION_PROCESS_TEXT` spike.
8. Manually validate selected-text entry on an Android device or emulator.
9. Add static templates and `{{selection}}` interpolation.
10. Add unit tests for template interpolation (`tasks/005-add-template-interpolation-unit-tests.md`).
11. Add simple template picker grouped by category.
12. Add template search and favorites.
13. Add prompt preview/edit screen.
14. Add copy/share/manual ChatGPT handoff.
15. Choose and document local storage approach in `docs/TECHNICAL_DESIGN.md` or an ADR if architecturally significant.
16. Persist templates and implement template management.
17. Persist history and implement history/settings flows.
18. Complete README, native integration notes, and manual test documentation.

## 7. Validation strategy

For each implementation task:

- Run the smallest relevant package script once available.
- Prefer `typecheck` for TypeScript changes.
- Prefer `lint` for code style/static checks.
- Add and run focused unit tests for pure logic such as `{{selection}}` interpolation once test tooling exists.
- Run Android build/start commands for native or platform integration changes.
- Do not claim manual Android validation unless it was actually performed on an emulator or device.
- Verify privacy-sensitive work does not add telemetry, analytics, backend calls, cloud sync, third-party text submission, or unjustified network permissions.

Expected baseline scripts after setup:

- Package-manager equivalent of `npm run android`.
- Package-manager equivalent of `npm run start`.
- Package-manager equivalent of `npm run typecheck`.
- Package-manager equivalent of `npm run lint`.
- Optional test command only after tests are intentionally introduced.

Automated test scope:

- Add unit tests for pure logic starting in Milestone 2, beginning with `{{selection}}` template interpolation.
- Do not add E2E tooling during the native selected-text spike. Keep `ACTION_PROCESS_TEXT` validation manual on an Android emulator or physical device because selected-text menu behavior varies by source app and Android environment.
- Reconsider lightweight Android E2E smoke tests near release readiness, after template picker, prompt preview, and handoff flows exist.

Native spike validation:

- Confirm manifest intent filter exists.
- Confirm selected-text extras are read correctly.
- Confirm React Native receives selected text on cold start.
- Confirm React Native receives selected text when app is already running, if supported by implementation.
- Confirm validation happens on an Android emulator or physical device.
- Confirm no network submission occurs for selected text.
- Confirm no new Android network permissions are introduced unless explicitly justified by the task.

## 8. Manual testing strategy

Manual Android validation requires an Android emulator or physical device. If neither is available, record that as a blocker and do not claim the selected-text spike is manually validated.

### Android selected-text entry

Test with supported apps from the PRD checklist where available:

- Chrome.
- Gmail.
- Telegram.
- Google Keep.
- Google Docs.
- PDF reader.
- Reddit app or browser.

Expected:

- Prompt Actions appears where Android supports process-text actions.
- Tapping Prompt Actions opens the app.
- Selected text appears correctly.
- Long selected text is displayed without breaking the screen.
- Empty or missing selected text shows a safe fallback.
- App behavior is acceptable on cold start and when already running.

### Prompt generation

Expected:

- `{{selection}}` is replaced exactly.
- Line breaks are preserved.
- Long selected text does not break layout.
- Generated prompt remains editable.
- No selected text leaves the device during generation.

### Handoff

Expected:

- Copy places the full prompt on the clipboard.
- Share sends the full prompt to the Android share sheet.
- Open ChatGPT does not lose the generated prompt and remains a manual handoff.
- No direct ChatGPT automation or auto-submit occurs.

## 9. Stop conditions

Stop and reassess before continuing if:

- Expo development build cannot support the required Android process-text integration without excessive native work.
- The app cannot appear in the selected-text contextual menu on a supported Android test device/emulator.
- Selected text cannot be passed reliably to React Native on cold start.
- No Android emulator or physical device is available when the task requires manual native validation.
- A proposed task requires backend, cloud sync, OpenAI API execution, iOS implementation, analytics/telemetry, unjustified network permissions, or direct ChatGPT automation.
- Native Android changes become hard to reproduce after prebuild/regeneration.
- Multiple package-manager lockfiles are introduced without an explicit migration decision.
- Validation scripts or Android build commands fail for reasons unrelated to the current task and block reliable development.

## 10. Portfolio/documentation requirements

- Keep ADRs for non-trivial architecture decisions.
- Keep task cards in `tasks/` small enough for one implementation session.
- Add `docs/TECHNICAL_DESIGN.md` before architecture, storage, or native Android implementation tasks.
- Document Android manifest/activity changes when implementing `ACTION_PROCESS_TEXT`.
- README should include:
  - Product summary.
  - Core selected-text flow.
  - Android development-build requirement.
  - Local-first privacy stance.
  - Setup and validation commands.
  - Manual test checklist or link to it.
  - Known limitations.
- Include demo notes or video instructions once the selected-text MVP works.

# Implementation Plan: Android Selected-Text Prompt App

## 1. Objective

Build an Android-first React Native app that turns selected text from other Android apps into reusable ChatGPT-ready prompts.

The MVP must first prove the Android selected-text entry path:

Selected text → Android `ACTION_PROCESS_TEXT` menu action → Prompt Actions opens → selected text is displayed in the app.

After that spike works, implement local templates, prompt generation, preview/edit, copy/share/Open ChatGPT handoff, local template management, and local history.

## 2. Assumptions

- The repository is currently mostly empty: no `package.json`, no Expo/React Native app, no `android/` directory, no TypeScript config, and no test/lint setup were found.
- `docs/PRD.md` is the source of product scope.
- `docs/TECHNICAL_DESIGN.md` does not currently exist.
- ADR `docs/adr/2026-06-03-use-expo-development-build-android-mvp.md` proposes Expo development build for the Android MVP.
- Expo Go is not a valid validation target for the Android process-text integration because native Android manifest/activity behavior is required.
- The safest MVP interpretation is Android-only, local-first, no backend, no accounts, no cloud sync, and no OpenAI API execution.

## 3. Non-goals

- iOS support.
- Backend services.
- User accounts.
- Cloud sync.
- OpenAI API calls or direct model execution.
- Direct ChatGPT automation, auto-submit, or undocumented deep-link dependency.
- Public prompt marketplace.
- Dynamic Android menu entries for every template.
- UI polish before the Android selected-text spike is proven.

## 4. Technical risks

- Android `ACTION_PROCESS_TEXT` availability varies by source app and Android implementation.
- Expo development builds require native build setup; Expo Go cannot validate the core native behavior.
- Native Android changes may be lost or become hard to reproduce if prebuild/config-plugin decisions are not documented.
- Passing process-text intent data into React Native may require careful handling for cold start and already-running app cases.
- ChatGPT handoff is unreliable if it depends on undocumented deep links; copy/share/open must remain the stable handoff path.
- Long selected text may create layout, performance, or clipboard/share edge cases.
- Adding storage/state libraries too early may create churn before the selected-text entry point is proven.

## 5. Milestones

### Milestone 0: Project foundation and debug tooling

Goal: Create a minimal Expo TypeScript development-build project that can support Android native integration.

Acceptance criteria:

- `package.json` exists with scripts for starting, Android development, typecheck, and lint where feasible.
- Expo/React Native TypeScript app structure exists.
- Android development-build workflow is documented enough for the first native spike.
- Minimal app renders a simple screen.
- No product template CRUD, backend, cloud, or API work is added.

### Milestone 1: Android Process Text Spike

Goal: Prove selected text can enter the app from Android contextual menu.

Acceptance criteria:

- Android manifest/activity setup supports `ACTION_PROCESS_TEXT` for `text/plain`.
- App appears in supported Android selected-text menus.
- Tapping the action opens Prompt Actions.
- Selected text is displayed in the app.
- Empty/missing text is handled gracefully.
- Cold start and already-running app behavior are checked.
- Native Android changes are documented.

### Milestone 2: Static templates and template engine

Goal: Generate prompts from selected text using local hardcoded templates.

Acceptance criteria:

- Default templates exist in local TypeScript data.
- Templates are grouped by PRD categories.
- User can choose a template from a simple list.
- `{{selection}}` interpolation works and preserves line breaks.
- Missing selected text has a clear empty state.

### Milestone 3: Prompt preview and handoff

Goal: Make generated prompts usable without direct ChatGPT automation.

Acceptance criteria:

- Generated prompt is shown before handoff.
- User can edit the generated prompt.
- Copy action copies the full prompt.
- Share action sends the full prompt to Android share sheet.
- Open ChatGPT action is a manual handoff and does not depend on auto-submit.
- Long prompts remain editable and usable.

### Milestone 4: Local template management

Goal: Allow user-created templates after the core selected-text flow works.

Acceptance criteria:

- User can create, edit, duplicate, delete, and favorite templates.
- Template title and body are required.
- App warns when a template body does not include `{{selection}}`.
- Templates persist locally.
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

### Milestone 6: Portfolio documentation and release readiness

Goal: Make the project understandable and demonstrable.

Acceptance criteria:

- README explains product flow, architecture, local-first privacy stance, and Android native integration.
- Manual test checklist is complete and includes results.
- Known limitations are documented.
- Demo instructions or demo video notes are included.

## 6. Recommended task order

1. Initialize Expo TypeScript development-build foundation.
2. Add baseline debug tooling and validation scripts.
3. Add a minimal app shell that can display selected text/debug state.
4. Create technical design for Android process-text integration.
5. Implement Android `ACTION_PROCESS_TEXT` spike.
6. Manually validate selected-text entry from supported Android apps.
7. Add hardcoded default templates and `{{selection}}` interpolation.
8. Add simple template picker grouped by category.
9. Add prompt preview/edit screen.
10. Add copy and share handoff actions.
11. Add manual Open ChatGPT handoff.
12. Choose and document local storage approach.
13. Persist templates and implement template management.
14. Persist history and implement history/settings flows.
15. Complete README, native integration notes, and manual test checklist.

## 7. Validation strategy

For each implementation task:

- Run the smallest relevant package script once available.
- Prefer `typecheck` for TypeScript changes.
- Prefer `lint` for code style/static checks.
- Run Android build/start commands for native or platform integration changes.
- Do not claim manual Android validation unless it was actually performed on an emulator or device.

Expected baseline scripts after setup:

- `npm run android` or equivalent package-manager command.
- `npm run start`.
- `npm run typecheck`.
- `npm run lint`.
- Optional `npm test` only after tests are intentionally introduced.

Native spike validation:

- Confirm manifest intent filter exists.
- Confirm selected-text extras are read correctly.
- Confirm React Native receives selected text on cold start.
- Confirm React Native receives selected text when app is already running, if supported by implementation.

## 8. Manual testing strategy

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

### Prompt generation

Expected:

- `{{selection}}` is replaced exactly.
- Line breaks are preserved.
- Long selected text does not break layout.
- Generated prompt remains editable.

### Handoff

Expected:

- Copy places the full prompt on the clipboard.
- Share sends the full prompt to the Android share sheet.
- Open ChatGPT does not lose the generated prompt and remains a manual handoff.

## 9. Stop conditions

Stop and reassess before continuing if:

- Expo development build cannot support the required Android process-text integration without excessive native work.
- The app cannot appear in the selected-text contextual menu on a supported Android test device/emulator.
- Selected text cannot be passed reliably to React Native on cold start.
- A proposed task requires backend, cloud sync, OpenAI API execution, iOS implementation, or direct ChatGPT automation.
- Native Android changes become hard to reproduce after prebuild/regeneration.
- Validation scripts or Android build commands fail for reasons unrelated to the current task and block reliable development.

## 10. Portfolio/documentation requirements

- Keep ADRs for non-trivial architecture decisions.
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

# Implementation Plan: React Native Management UI Redesign

## 1. Objective

Refactor the React Native full app from a debug/admin-style surface into a clean product management UI for Prompt Actions.

The native Kotlin popup remains the primary usage surface:

```text
Selected Android text
→ Prompt Actions context-menu item
→ native Kotlin popup
→ choose template
→ generated prompt
→ copy/share/AI handoff
```

The React Native app should now do one clear job:

```text
Manage templates, history, and settings used by the native popup.
```

Target React Native UX:

- A polished Android-first app shell inspired by the provided reference mockup.
- Main screen: `Templates`.
- Secondary screens: `History`, `Favorites`, and `Settings` if bottom navigation is introduced; otherwise `Templates` first with clear secondary navigation.
- Compact template rows grouped by popup visibility:
  - `Shown in popup`
  - `Hidden templates`
- Template rows show only product-facing information:
  - favorite star
  - local icon
  - title
  - one-line description/body preview
  - popup on/off toggle
- Full template body and destructive actions live in the template editor/detail screen.
- Normal UI hides implementation details such as SQLite, native popup internals, package names, sort numbers, debug refresh controls, and architecture explanations.

This plan updates the previous post-MVP native popup polish plan. Native popup polish has already progressed through the current task set; the next product priority is React Native management UI refactor and redesign.

## 2. Assumptions

These assumptions are based on the repository and current docs at the time this plan was updated.

- The app is an Android-only Expo development-build React Native app.
- Native Android files are checked in under `android/`.
- `ACTION_PROCESS_TEXT` currently routes to `ProcessTextPopupActivity`, not the React Native app.
- The native popup is implemented in Kotlin and must remain Kotlin-native for selected-text workflow speed and reliability.
- React Native currently owns template management, local history, settings, and reset defaults.
- Shared local storage uses SQLite through `expo-sqlite` on React Native and direct Android SQLite reads in Kotlin.
- `App.tsx` is currently large and should be split into screens/components as part of the redesign.
- Current package manager is npm with `package-lock.json`.
- Existing validation scripts are `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run e2e -- <flow>`.
- Existing Maestro flows cover React Native template/history/settings paths and native popup direct-intent smoke paths.
- The user prefers the new visual direction shown in the reference design: clean white/light-gray background, blue accent, compact list rows, app icon/title header, search, shown/hidden sections, and bottom navigation-style affordances.
- Recommended stack from product direction:
  - UI/styling: NativeWind plus custom components, if adopted in a scoped setup task.
  - Icons: `lucide-react-native`.
  - Animation: Reanimated only when a scoped animation task needs it.
  - Navigation: Expo Router or React Navigation; choose the smallest safe migration for this existing single-entry Expo app.
  - Lists: FlashList only if template/history list performance becomes a real issue.
  - Bottom sheet/modal: `@gorhom/bottom-sheet` only if a scoped RN UX task needs it.

## 3. Non-goals

Do not include these in this redesign unless a future task explicitly changes scope:

- iOS support.
- Backend services.
- User accounts.
- Cloud sync.
- Analytics or telemetry.
- OpenAI/model API execution.
- Direct ChatGPT/Claude/Gemini automation.
- Auto-submit into any AI app.
- Accessibility-based text injection.
- Public prompt marketplace.
- Replacing the native Kotlin popup with React Native.
- Changing Android process-text manifest routing.
- Changing native popup copy/share/AI handoff behavior.
- Changing the SQLite schema unless a task explicitly proves a migration is required.
- Adding large dependencies speculatively.
- Adding reorder/drag-and-drop until the compact list and editor flows are stable.
- Exposing package names, SQLite details, sort order, storage internals, or debug refresh controls in normal product UI.

## 4. Technical risks

### App.tsx refactor risk

`App.tsx` currently coordinates storage initialization, template CRUD, prompt preview, history, settings, and UI. A large rewrite could break behavior.

Mitigation:

- Start with an audit and component boundary task.
- Extract screens/components incrementally.
- Keep existing storage adapters and pure template logic intact.
- Run TypeScript, lint, unit tests, and relevant Maestro flows after each slice.

### Navigation dependency risk

Adding Expo Router or React Navigation changes app structure and E2E startup selectors.

Mitigation:

- Make navigation choice explicit in the first implementation task.
- Prefer the smallest migration that supports the desired UI.
- Do not introduce both routing systems.
- Update Maestro flows in the same task when selectors change.

### Styling stack risk

NativeWind setup can affect Babel/Metro/Tailwind config and class-name typing. Reanimated can require native build/config considerations.

Mitigation:

- Add NativeWind only in a dedicated setup task with validation.
- Do not add Reanimated until an animation task needs it.
- Keep a fallback path using StyleSheet/custom components if dependency setup becomes too large for the current milestone.

### E2E selector drift

The redesign intentionally changes labels and layout, which can break Maestro flows.

Mitigation:

- Preserve or replace test IDs deliberately.
- Update Maestro flows alongside UI changes.
- Prefer stable `testID`/accessibility labels over visible copy where copy is likely to change.

### Product behavior regression

Removing debug-looking UI could accidentally remove real user flows such as create/edit/duplicate/delete, history copy/delete/clear, settings toggles, or reset defaults.

Mitigation:

- Treat current functionality as behavior to preserve unless this plan explicitly removes it from normal UI.
- Move actions into better screens rather than deleting behavior.
- Keep acceptance criteria behavior-based, not only visual.

### Native popup sync regression

The RN app controls which templates appear in the native popup. Redesigning template toggles or save flows could break SQLite state used by Kotlin.

Mitigation:

- Keep existing `isEnabledInPopup`, favorite, sort order, and template body storage contracts.
- Validate template editor to native popup sync with existing or updated Maestro flow.
- Do not touch Kotlin/native storage code during RN redesign unless a task explicitly scopes it.

### History product ambiguity

Current React Native history saves are explicit from the RN prompt preview path, while docs also state the native popup does not write history. The new UX proposal says history should be separate and simple; it also suggests generated prompts are saved from native popup, but native popup history writes are not implemented.

Conflict and safest MVP interpretation:

- Keep history as a separate RN screen for existing local history entries.
- Do not claim native popup history saving exists.
- Do not implement native popup history writes in this redesign.
- If the local RN draft/preview path is removed from normal UI, preserve history list management but avoid promising new saves until a future scoped task defines where saved prompts come from.

## 5. Milestones

### Milestone RN-0: Baseline audit and redesign task setup

Goal:

Create a safe implementation boundary before product code changes.

Acceptance criteria:

- Current RN app structure and existing user-facing behaviors are documented briefly in a task or audit note.
- Current Maestro flows impacted by the redesign are identified.
- Navigation decision is made: React Navigation, Expo Router, or no dependency for the first slice.
- Styling dependency decision is made: NativeWind now, or custom StyleSheet components first.
- The first implementation slice is small enough to merge without redesigning every screen at once.
- No product code changes are made in the audit-only task.

### Milestone RN-1: App shell and design system foundation

Goal:

Introduce the new product shell and reusable UI primitives without changing storage behavior.

Target UI:

- White/light-gray background.
- Blue primary accent.
- App icon tile and `Prompt Actions` header.
- Modern compact spacing and typography.
- Bottom navigation or equivalent top-level section navigation.

Acceptance criteria:

- The app opens to `Templates` by default.
- Navigation exposes `Templates`, `History`, `Favorites`, and `Settings`, or a documented simpler MVP alternative.
- Shared UI primitives exist for:
  - screen container
  - header
  - search field
  - section header with count
  - compact row/card
  - primary button
  - switch/toggle row
  - empty state
- Product UI does not mention SQLite, package names, implementation internals, or debug storage controls.
- Existing storage initialization still occurs safely.
- `npm run typecheck`, `npm run lint`, and `npm run test` pass.

### Milestone RN-2: Redesigned Templates screen

Goal:

Make template management feel like the main product control panel.

Target UI:

```text
Prompt Actions                         + New template

Search templates

Shown in popup                         count
- Favorite icon, template icon, title, one-line preview, popup on toggle

Hidden templates                       count
- Favorite icon, template icon, title, one-line preview, popup off toggle
```

Acceptance criteria:

- Templates are grouped by `isEnabledInPopup` into `Shown in popup` and `Hidden templates`.
- Search filters both groups.
- Rows are compact and do not show full prompt body, sort order, default metadata, or repeated action button stacks.
- Favorite state is visible and toggleable from the row.
- Popup visibility is visible and toggleable from the row.
- Tapping a row opens the template editor/detail screen.
- `+ New template` opens the create template editor.
- Existing create/edit/favorite/popup-enabled persistence still works.
- Native popup template sync remains valid after toggling a template on/off.
- Relevant Maestro template-management flow is updated or replaced.

### Milestone RN-3: Redesigned Template editor/detail flow

Goal:

Move full template details and destructive actions out of list cards and into a focused editor screen.

Target UI:

```text
Edit template

Title
Category
Shown in popup toggle
Favorite toggle
Prompt body

Save
Duplicate
Delete
```

Acceptance criteria:

- Create and edit use one coherent editor surface.
- Title and body validation remain intact.
- Missing `{{selection}}` warning remains intact but is written in user-facing language.
- Save persists template changes to SQLite.
- Duplicate is available from the editor/detail flow.
- Delete is available from the editor/detail flow with confirmation.
- Destructive actions are not repeated on every template row.
- After save/delete/duplicate, the app returns to a predictable Templates state.
- Existing unit tests for editor state continue to pass.
- Maestro create/edit/duplicate/delete flows are updated.

### Milestone RN-4: Favorites screen

Goal:

Make favorites useful without complicating the main Templates screen.

Acceptance criteria:

- Favorites screen lists only favorite templates.
- Favorite rows use the same compact row component as Templates.
- Empty state is short and product-facing.
- Tapping a favorite opens the template editor/detail screen.
- Popup visibility toggle behavior remains consistent with Templates.
- No duplicate template CRUD logic is introduced.

### Milestone RN-5: Redesigned History screen

Goal:

Separate local history from template management and remove debug-style copy.

Acceptance criteria:

- History is its own screen/section.
- Empty state is clean and appears only once.
- Existing saved history rows, if any, show template title, date/context, one-line generated prompt preview, and copy action.
- Delete-one and clear-all remain available with confirmations.
- No refresh button is required in normal UI.
- The screen does not imply native popup history saving exists unless that is implemented in a future task.
- Existing history storage helpers and tests remain valid.
- Maestro history flow is updated or replaced.

### Milestone RN-6: Redesigned Settings screen

Goal:

Make settings user-facing and hide implementation internals.

Target UI:

```text
Settings

AI apps
ChatGPT  on/off
Claude   on/off
Gemini   on/off

History
Save prompts to history  on/off
Clear history

Templates
Reset default templates
```

Acceptance criteria:

- AI target settings show product labels only, not package names or fallback internals.
- History enabled toggle remains functional.
- Reset default templates remains functional and uses confirmation.
- Clear history remains available if not already fully handled on History screen.
- Settings copy avoids `SQLite`, `native popup`, package names, and architecture explanations.
- Native popup still reads enabled AI target settings from SQLite after toggles change.
- Maestro settings/reset defaults coverage is updated.

### Milestone RN-7: Remove local draft/preview from normal UI or move behind a scoped utility

Goal:

Stop the RN app from feeling like a duplicate selected-text prompt generator.

Acceptance criteria:

- The normal main RN UI no longer contains `Local prompt draft source`, `Preview a local draft`, or equivalent debug/product-confusing sections.
- Existing native popup remains the selected-text prompt generation surface.
- If a template test utility is preserved, it is clearly secondary and scoped as `Test template` or similar, not the home screen.
- Removing or moving the draft preview does not break template management, history list management, settings, or native popup sync.
- If history saving currently depended only on the RN draft path, the new UX does not promise history auto-save from native popup.

### Milestone RN-8: E2E, docs, and portfolio pass

Goal:

Make the redesigned RN app demonstrable and documented.

Acceptance criteria:

- Maestro flows reflect the new RN UX:
  - Templates screen basics.
  - Create/edit template.
  - Duplicate/delete template from editor/detail.
  - Popup-enabled template sync to native popup.
  - History copy/delete/clear where still applicable.
  - Settings AI target/history/reset defaults.
- README and demo notes describe RN app as the management surface and native popup as the usage surface.
- Screenshots or demo notes are updated after the UI stabilizes.
- Known limitations remain honest:
  - source-app process-text exposure is app-dependent
  - native popup does not write history unless a future task implements it
  - Claude/Gemini handoff remain placeholders if unchanged
  - no backend/model execution/auto-submit

## 6. Recommended task order

1. `071-rn-redesign-audit-and-navigation-decision`
   - Audit current `App.tsx`, RN components, storage hooks, and impacted Maestro flows.
   - Decide React Navigation vs Expo Router vs simple in-file section state for the first slice.
   - Decide NativeWind now vs custom StyleSheet primitives first.
   - No product code changes.

2. `072-rn-app-shell-and-design-system-foundation`
   - Add the new app shell and reusable UI primitives.
   - Introduce navigation if selected.
   - Keep current screen content mostly intact behind the new shell where possible.

3. `073-rn-redesign-templates-screen-compact-rows`
   - Replace large template cards with grouped compact rows.
   - Add search and `Shown in popup` / `Hidden templates` grouping.
   - Keep row toggles functional.

4. `074-rn-redesign-template-editor-detail-flow`
   - Move full body, duplicate, delete, and confirmations into the editor/detail flow.
   - Update create/edit/duplicate/delete Maestro flows.

5. `075-rn-add-favorites-screen`
   - Add or finalize Favorites tab/screen using shared compact rows.
   - Keep behavior consistent with Templates.

6. `076-rn-redesign-history-screen`
   - Make History a separate clean screen.
   - Remove refresh/debug copy.
   - Keep copy/delete/clear behavior.

7. `077-rn-redesign-settings-screen`
   - Hide package names and implementation details.
   - Keep AI target, history, clear history, and reset default behavior.

8. `078-rn-remove-or-relocate-local-draft-preview`
   - Remove confusing local draft/preview from normal UI or move it to a scoped template test utility.
   - Keep product claims aligned with actual history behavior.

9. `079-rn-redesign-maestro-and-doc-sync`
   - Update E2E docs and affected Maestro flows after the RN redesign settles.
   - Update README/demo notes only with verified behavior.

10. `080-rn-redesign-final-validation-pass`
    - Run typecheck/lint/tests and selected Maestro flows.
    - Record manual app-icon and RN management UI smoke status.
    - Do not claim native source-app testing unless rerun.

## 7. Validation strategy

### For every RN product code task

Run the smallest relevant checks, normally:

```text
npm run typecheck
npm run lint
npm run test
```

If the task changes Maestro-visible UI, also run or update the relevant flow:

```text
npm run e2e -- e2e/maestro/<flow>.yaml
```

### For navigation or dependency setup tasks

Also validate:

- Metro starts in development-client mode.
- Android app launches from app icon into the RN management UI.
- Existing storage initialization does not crash on a cleared app state.
- Maestro startup helper still reaches the management UI, or is updated in the same task.

### For template management tasks

Validate:

- Create template.
- Edit template.
- Duplicate template.
- Delete template.
- Toggle favorite.
- Toggle shown/hidden in popup.
- Search filters visible rows.
- Native popup sync through existing direct `ACTION_PROCESS_TEXT` flow where feasible.

### For settings tasks

Validate:

- AI target toggles persist.
- History enabled toggle persists.
- Reset default templates still restores bundled defaults while preserving custom templates where current behavior promises that.
- Native popup can still read AI target enabled settings if that behavior is touched.

### For history tasks

Validate:

- Existing history rows load.
- Empty state is clean.
- Copy action works.
- Delete-one works.
- Clear-all works with confirmation.
- UI does not claim native popup history writes unless implemented.

### For native Android changes

This RN redesign plan should not require native Android changes. If a future task unexpectedly touches native Android files:

- Read `docs/TECHNICAL_DESIGN.md` and relevant ADRs first.
- Keep checked-in Android files and `plugins/android/` templates aligned.
- Run:

```text
cd android && ./gradlew :app:assembleDebug
```

- Run a direct native popup Maestro smoke if behavior could be affected.

## 8. Manual testing strategy

Manual testing should focus on the RN management app for this redesign, while preserving native selected-text claims as existing documented behavior unless explicitly rerun.

### RN management UI manual smoke

On an installed development build:

- App icon opens the RN management app, not the native popup.
- Templates is the default screen.
- Search filters templates.
- `Shown in popup` and `Hidden templates` groups are understandable.
- Row favorite toggle persists after navigating away/back.
- Row popup visibility toggle persists after navigating away/back.
- Tapping a row opens the editor.
- Creating a new template works.
- Editing title/body/category works.
- Deleting and duplicating require intentional actions.
- Favorites screen shows only favorites.
- History screen has one clean empty/list state.
- Settings screen hides package names and technical storage details.
- Reset default templates confirmation works.

### Native popup regression smoke

Only when a task changes template persistence, popup-enabled state, AI target settings, or docs claiming native behavior:

- Launch native popup by direct adb `ACTION_PROCESS_TEXT` intent.
- Confirm enabled templates appear.
- Confirm a newly enabled RN template can appear in the native popup.
- Confirm a disabled RN template does not appear.
- Confirm AI target enabled/disabled settings are reflected if settings were touched.

### Source-app selected-text manual testing

Not required for every RN redesign task. Required before public demo/release claims:

- Rerun a supported source-app matrix such as Chrome plus at least one other browser/text app.
- Record device model, Android version/API, build type, and app version/build identifier where available.
- Do not claim source-app validation unless it actually ran.

## 9. Stop conditions

Stop implementation and reassess if any of these occur:

- Navigation setup requires broad native/prebuild changes beyond the scoped task.
- NativeWind or another styling dependency causes Metro/Babel/native build instability that cannot be fixed locally within the task.
- The redesign requires a SQLite schema migration not explicitly planned.
- Existing template CRUD or popup-enabled sync breaks and cannot be fixed within the slice.
- The RN app can no longer launch from the app icon.
- Maestro startup cannot reach the management app after navigation changes and no stable replacement selector is available.
- A task would need backend/cloud/API/model execution/telemetry to proceed.
- A task would require changing native popup behavior even though it is scoped to RN UI.
- The UI starts exposing implementation details again to make acceptance criteria easier.

## 10. Portfolio/documentation requirements

After the redesigned RN UI stabilizes:

- Update `README.md` to describe:
  - native popup as the usage surface
  - React Native app as the management surface
  - clean template/settings/history management
  - local-first privacy stance
- Update `docs/DEMO_NOTES.md` with the new demo path:
  - app icon opens management UI
  - choose shown/hidden templates
  - create/edit a template
  - use selected text in supported Android app/native popup
- Update `docs/MANUAL_TEST_RESULTS.md` only with manual tests that actually ran.
- Update `docs/RELEASE_READINESS.md` if the redesign changes release gaps or validation status.
- Add screenshots for the redesigned RN Templates screen once implemented.
- Keep limitations visible:
  - Android source apps decide whether to show `ACTION_PROCESS_TEXT`
  - Expo Go is not enough for native validation
  - native popup does not write history unless future work implements it
  - Claude/Gemini handoff remain guarded placeholders if unchanged
  - no backend, telemetry, model API, direct automation, or auto-submit

## Current open questions and risks

- Choose React Navigation or Expo Router. Safest likely first choice is React Navigation or a small explicit in-app tab state because the current app is a single Expo entry file; Expo Router is a larger structure migration.
- Choose NativeWind now or defer. NativeWind matches the requested stack, but a custom StyleSheet design system may be safer for the first refactor slice.
- Decide whether `Favorites` deserves its own bottom tab in MVP or should be a filter on Templates. The reference design includes a Favorites tab.
- Decide whether the local RN draft/preview path should be removed entirely from normal UI or preserved as a secondary `Test template` utility.
- Decide whether native popup history writes are a future product requirement. They are not included in this redesign plan.

## Summary

1. Plan created/updated: `docs/IMPLEMENTATION_PLAN.md` now targets the React Native management UI redesign/refactor based on the new UI/UX direction.
2. Key milestones: RN audit/setup, app shell/design system, compact Templates screen, editor/detail flow, Favorites, History, Settings, local draft cleanup, E2E/docs sync, final validation.
3. First recommended task card: `071-rn-redesign-audit-and-navigation-decision`.
4. Open questions or risks: navigation choice, NativeWind timing, Favorites tab vs filter, fate of local draft preview, and whether native popup history writes should be a later scoped feature.

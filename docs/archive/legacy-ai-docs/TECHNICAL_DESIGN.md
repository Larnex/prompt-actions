# Technical Design

## Current Foundation

Prompt Actions is an Android-only Expo development-build app with native Android files checked in.

Current tooling:

- Package manager: npm.
- Root lockfile: `package-lock.json`.
- App framework: Expo SDK 56 with React Native and TypeScript.
- React Native version: 0.85.x.
- Development-build dependency: `expo-dev-client`.
- Clipboard dependency: `expo-clipboard` for current React Native copy actions.
- Validation scripts: `npm run typecheck`, `npm run lint`, and `npm run test`.
- Android run script: `npm run android`, mapped to `expo run:android`.
- Unit test runner: Vitest for pure TypeScript logic tests.
- E2E smoke tests: Maestro flows under `e2e/maestro/` run through the single `npm run e2e -- <flow>` script; React Native template-management and history scenarios are split by behavior with shared subflows under `e2e/maestro/_shared/`, use `testID`/accessibility selectors, Maestro `clearState`, YAML-owned dev-client `openLink` startup, and a defensive Expo dev-client UI dismissal subflow, while native popup assertion flows require a preceding local `adb shell am start` with `ACTION_PROCESS_TEXT` extras.

Expo Go is not a valid runtime for the core Android integration because selected-text handling and the native contextual popup require Android manifest/activity behavior.

## Platform Scope

The MVP is Android-first. `app.json` limits Expo platforms to Android.

Out of scope for the MVP:

- iOS support.
- Backend services.
- User accounts.
- Cloud sync.
- OpenAI API execution.
- Direct ChatGPT automation.
- Auto-submit into AI apps.
- Dynamic Android OS-level menu entries for every template.

## Product Pivot Summary

The previous implementation path opened the React Native app from Android `ACTION_PROCESS_TEXT`, then showed selected text, templates, prompt preview, copy, and share inside the React Native shell.

The updated product direction is a hybrid architecture:

```text
Android selected text
→ ACTION_PROCESS_TEXT
→ native Kotlin dialog-style Activity
→ template picker
→ generated prompt
→ AI-focused handoff picker / copy / share fallback
```

React Native remains the full app layer for template management, history, settings, onboarding, and future polish.

## Hybrid Architecture

Prompt Actions has two runtime surfaces.

### 1. Native Kotlin Contextual Popup

The contextual popup is the primary selected-text workflow.

Responsibilities:

- Receive Android `ACTION_PROCESS_TEXT` intents.
- Parse selected text from `Intent.EXTRA_PROCESS_TEXT`.
- Capture `Intent.EXTRA_PROCESS_TEXT_READONLY` when useful.
- Show a lightweight dialog-style Activity.
- Display enabled templates.
- Render generated prompts with `{{selection}}` interpolation.
- Offer an AI-focused handoff picker.
- Copy generated prompts.
- Share generated prompts.
- Attempt direct AI-app handoff only as an optimization.
- Fall back safely when target apps are unavailable or do not accept prefilled text.

The popup should be Kotlin-first for startup speed and reliability. It should not require loading the React Native bridge before the user can choose a template.

### 2. React Native Full App

The full app is the management surface.

Responsibilities:

- Template management:
  - create
  - edit
  - duplicate
  - delete
  - favorite
  - reorder
  - enable/disable in popup
- History UI:
  - view locally saved prompts
  - explicitly save the current React Native prompt preview
  - copy/delete/clear local history entries
- Settings UI.
- AI handoff target management.
- Onboarding and documentation screens if added later.

React Native should not be required for the fast contextual selected-text flow once the native popup is implemented.

## Current Native Android Status

Native Android selected-text behavior was initially spiked through `MainActivity`; current selected-text routing targets a dedicated native popup Activity.

Existing native files:

- `android/app/src/main/AndroidManifest.xml`
- `android/app/src/main/java/com/promptactions/app/MainActivity.kt`
- `android/app/src/main/java/com/promptactions/app/MainApplication.kt`
- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`
- `android/app/src/main/java/com/promptactions/app/ProcessTextState.kt`
- `android/app/src/main/java/com/promptactions/app/PromptTemplateRenderer.kt`
- `android/app/src/main/java/com/promptactions/app/DefaultPopupTemplates.kt`
- `android/app/src/main/java/com/promptactions/app/AiTargetDetector.kt`
- `android/app/src/main/java/com/promptactions/app/SharedTemplateStorage.kt`

Current behavior:

- `AndroidManifest.xml` registers the `ACTION_PROCESS_TEXT` / `text/plain` intent filter on `.ProcessTextPopupActivity`.
- `.MainActivity` remains the launcher and Expo dev-client/deep-link React Native host; it no longer handles process-text intents.
- `ProcessTextPopupActivity.kt` exists as a native dialog-style Activity and is now the process-text target. It safely reads process-text selection, shows a concise empty state for missing/blank text, shows long selected text in a bounded scrollable preview, reads popup-enabled templates from shared SQLite storage when available, falls back to three hardcoded Kotlin templates when storage is missing/unreadable/empty, renders a bounded scrollable generated-prompt preview with Kotlin `{{selection}}` replacement after template selection, exposes guarded native copy and More apps/share actions for the full generated prompt, detects installed AI targets with local package-manager checks, implements a ChatGPT handoff with documented Android intent/package-launch fallbacks, and keeps Claude/Gemini as installed-only UI placeholders.
- The original React Native/MainActivity process-text handoff spike code has been removed; the superseded ADR remains as historical context only.

## Target Native Android Design

### Process Text Entry Intent

The selected-text entry uses Android process text:

- Action: `android.intent.action.PROCESS_TEXT` (`Intent.ACTION_PROCESS_TEXT`).
- Category: `android.intent.category.DEFAULT`.
- MIME type: `text/plain`.
- Payload extra: `Intent.EXTRA_PROCESS_TEXT`.
- Read-only hint extra: `Intent.EXTRA_PROCESS_TEXT_READONLY`.

Selected text should be read as `CharSequence` and converted to plain `String`. Rich text spans are not required for the MVP.

The app should not attempt to replace selected text in the source app during the MVP.

### Activity Strategy

Target direction:

- Keep `MainActivity` as the React Native full app launcher.
- Add or refactor toward a dedicated Kotlin dialog-style Activity for `ACTION_PROCESS_TEXT`, for example `ProcessTextPopupActivity`.
- Register the process-text intent filter on the popup Activity once implemented.
- Use a dialog/no-history style where appropriate so the flow feels contextual and lightweight. The current popup shell uses a dialog-style Activity theme, no-history/recents behavior, Back dismissal, and outside-tap dismissal.

The superseded `MainActivity` process-text spike has been removed. `ACTION_PROCESS_TEXT` routes to `ProcessTextPopupActivity` from the manifest, and selected-text entry should continue avoiding the full React Native shell unless a future ADR intentionally adds a fallback.

### Popup Activity Behavior

Cold start from selected text:

1. Android starts the popup Activity from `ACTION_PROCESS_TEXT`.
2. The Activity extracts selected text and read-only metadata.
3. The Activity loads enabled templates from local storage or spike defaults.
4. The Activity displays a dialog-style template picker.
5. User selects a template.
6. Activity renders the generated prompt.
7. Activity shows handoff options.

Already-running behavior:

- If another process-text intent arrives while the popup or app is active, the latest selected text should replace the current popup state or open a new popup instance according to Android launch mode decisions.
- The behavior must be explicitly validated on emulator/device because process-text behavior varies by source app and Android version.

Normal launcher behavior:

- Launching Prompt Actions from the app icon should open the React Native full app.
- Normal launcher startup should not show stale selected text.

Empty or missing selected text:

- Missing, empty, or whitespace-only `Intent.EXTRA_PROCESS_TEXT` must not crash the popup.
- The current popup shows a concise empty state for missing or blank selected text.
- Copy/share/handoff actions should be disabled or guarded for empty generated prompt content once those actions exist.

Long selected text:

- Long selected text must not break layout.
- The current popup shows selected text in a bounded native scrollable preview and preserves line breaks.
- The preview text is not used as the source for template rendering, copy, share, or AI handoff.
- The current generated-prompt preview is also bounded and scrollable so handoff actions remain reachable.

## Template Rendering

### Current TypeScript Template Engine

Current TypeScript files under `src/features/templates/` define:

- default templates
- template categories
- template grouping
- template filtering
- `{{selection}}` interpolation
- unit tests for pure template logic

This remains valid and should be preserved for the React Native full app and test coverage.

### Native Popup Template Rendering

The native popup needs Kotlin-side template rendering because it should not wait for React Native to load.

MVP rendering contract:

- Support exact `{{selection}}` replacement.
- Replace every occurrence of `{{selection}}`.
- Preserve selected-text whitespace and line breaks.
- Treat whitespace-only selected text as an explicit empty-selection state.
- Do not send selected text to any backend or model API.

The current popup reads enabled templates from shared SQLite storage without loading React Native. Stored template rows provide the native popup button title and body, and selecting one renders a bounded scrollable generated-prompt preview locally with `{{selection}}` replacement. If the shared database, table, or enabled template rows are unavailable, the popup falls back to three hardcoded choices: Summarize, Explain in simple terms, and Translate. The popup can copy the full generated prompt through Android clipboard APIs, open Android's More apps/share chooser after explicit user action, or attempt ChatGPT handoff through documented Android plain-text/package launch behavior with copy-open fallback. Installed AI target detection is local and best-effort. Claude and Gemini remain UI-only placeholders when detected.

Longer-term, React Native template management should write user changes to shared storage so the native popup reflects enabled/disabled templates, ordering, and edits.

## Shared Local Storage

A React Native-side shared template storage foundation now exists using `expo-sqlite`; the storage direction is documented in `docs/adr/2026-06-04-use-sqlite-for-shared-local-storage.md`.

The target architecture requires storage that both native Kotlin and React Native can access. The chosen direction is SQLite:

- React Native should use `expo-sqlite` for template, settings, AI target, and history reads/writes.
- The native Kotlin popup should read the same app-local SQLite database directly through Android SQLite APIs, behind a small storage adapter.
- Hardcoded Kotlin popup templates remain fallback/default seed data until persistence is implemented.

Storage must support:

- Prompt templates.
- Template enabled/disabled state for popup.
- Template ordering.
- Favorite state.
- AI handoff target settings.
- Prompt history if history is enabled.

The previous options considered were SharedPreferences/DataStore with a React Native bridge, MMKV, and SQLite. SQLite was chosen because it better fits structured templates, ordering, settings, and future history without introducing a second storage engine.

Current React Native database contract:

- Database filename: `prompt-actions.db`.
- Expo SQLite default Android directory: `<app files dir>/SQLite`, matching `expo-sqlite`'s native `defaultDatabaseDirectory`.
- Native popup path: `<app files dir>/SQLite/prompt-actions.db`.
- Template table: `prompt_templates`.
- History table: `prompt_history`.
- Template booleans are stored as integer `0`/`1` flags for native Android readability.
- Template and history timestamps are stored as ISO strings.
- Default templates are seeded only once, tracked by a small SQLite metadata flag, so deleting all local template rows does not immediately reseed defaults.
- The React Native management shell initializes shared template storage on launch, renders templates from SQLite, and persists favorite and popup-enabled toggles through the shared upsert path.
- React Native template storage uses a singleton `expo-sqlite` database promise and serializes top-level template storage operations to avoid overlapping initialization/read/write calls on Android.
- The React Native management shell includes a storage runtime smoke action that initializes storage, reads all templates, reads popup-enabled templates, and confirms repeated initialization does not duplicate defaults. Task 025 runtime smoke was user-reported as passed.
- React Native history storage helpers can initialize `prompt_history`, insert complete caller-provided history entries, list entries newest first, delete one history entry, and clear all history rows without modifying templates.
- The React Native full app shell includes a local source-text input for composing prompts in the management app. Android selected-text entry uses the native popup instead of the React Native shell, and the local source text is not persisted by itself.
- The React Native full app shell includes a local history section that loads entries from SQLite, shows empty/history states, copies previous generated prompts, deletes one entry, clears all entries with confirmation, and can save the current React Native prompt preview only after an explicit user tap.
- React Native settings storage helpers can initialize local `app_settings` and `ai_handoff_targets` tables, persist the history-enabled setting, and persist enabled/disabled states for the default ChatGPT, Claude, and Gemini target rows. The full app settings section can toggle those values locally, and the native popup reads enabled AI target rows from shared SQLite when available.
- The React Native settings section can explicitly reset bundled default templates by upserting the current default template rows back into SQLite after confirmation. This recreates missing defaults and restores edited defaults while preserving custom templates, history, and settings.
- The native popup reads enabled templates directly from SQLite without loading React Native and orders them deterministically by `sort_order ASC`, `title COLLATE NOCASE ASC`, then `id COLLATE NOCASE ASC`, matching the React Native storage adapter's popup-enabled template read order. It falls back to hardcoded Kotlin templates when the database, table, required columns, readable rows, or enabled rows are unavailable. It also reads persisted enabled AI target settings from `ai_handoff_targets` and falls back to existing installed-target detection when settings storage is missing, unreadable, missing required columns, or has no known target rows.

Before connecting additional persistent history product flows:

- Keep empty, missing, or corrupt database states safe by falling back without crashing the popup.
- Keep native popup reads of persisted AI target settings crash-safe and fallback-only when settings storage is unavailable, missing required columns, or corrupt.
- Do not silently persist selected text or generated prompts from template selection, copy/share, app launch, or native popup use.

## Data Contracts

### Prompt Template

Target logical model:

```ts
type PromptTemplate = {
  id: string;
  title: string;
  category: string;
  body: string;
  isFavorite: boolean;
  isDefault: boolean;
  isEnabledInPopup: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};
```

Kotlin should use an equivalent data class when native templates are introduced.

### Process Text Handoff

The active process-text handoff contract is native-only: `ProcessTextPopupActivity` reads `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY` directly. The earlier React Native `ProcessTextHandoff` native module shape was removed with the stale MainActivity spike cleanup.

### AI Handoff Target

Target logical model:

```ts
type AiHandoffTarget = {
  id: string;
  label: string;
  packageName: string | null;
  isEnabled: boolean;
  fallbackBehavior: 'copy-open-app' | 'share' | 'copy-only';
};
```

Native Kotlin should use an equivalent data class once configurable handoff targets are implemented.

### Prompt History Item

Current React Native logical model:

```ts
type PromptHistoryItem = {
  id: string;
  templateId: string | null;
  templateTitle: string;
  selectedText: string;
  generatedPrompt: string;
  handoffTarget: string | null;
  createdAt: string;
};
```

SQLite table contract:

- Table: `prompt_history`.
- Nullable fields: `template_id`, `handoff_target`.
- Local text fields: `selected_text`, `generated_prompt`.
- Read order: `created_at DESC, id DESC`.

History storage is currently a foundation only. The React Native app does not yet automatically save selected text or generated prompts, and the native popup does not yet write history rows.

## Layered AI Handoff

The native popup should provide an AI-focused handoff picker rather than relying only on the Android system share sheet.

Recommended visible options:

- Send to ChatGPT.
- Send to Claude.
- Send to Gemini.
- Copy prompt.
- More apps.

Handoff logic should be layered:

```text
1. Try direct ACTION_SEND to the selected AI app if available.
2. If unavailable or unreliable, copy prompt and open the target AI app.
3. If the target app is unavailable, open Android share sheet through More apps.
4. If sharing is unavailable, copy prompt only.
```

Rules:

- Never auto-submit the prompt.
- Never use accessibility automation to click Send.
- Never make undocumented deep links a hard requirement.
- Always keep copy/share fallbacks.
- Handoff only happens after explicit user action.

Implementation notes:

- Use Android package visibility queries only for known target package checks that are needed. Current narrow package checks include ChatGPT (`com.openai.chatgpt`), Claude (`com.anthropic.claude`), and Gemini (`com.google.android.apps.bard`).
- Prefer documented Android intents such as `ACTION_SEND` for share-style handoff.
- If opening a target package after copying, handle `ActivityNotFoundException` or missing package safely.
- Show simple local feedback when the prompt is copied or when fallback behavior is used.

## Privacy and Network Constraints

Selected text must remain on-device unless the user explicitly copies, shares, or hands it off to another app.

The selected-text and popup workflows must not add:

- backend calls
- telemetry
- analytics
- OpenAI API calls
- direct model execution
- cloud sync
- direct ChatGPT automation
- broad or unjustified Android permissions

The current Expo development build may include development permissions such as internet access. That must not be interpreted as permission to transmit selected text.

## React Native Full App Status

Current React Native app shell already contains still-valid pieces:

- Process-text handoff display.
- Default template seed data.
- `{{selection}}` interpolation.
- Grouped stored-template picker.
- Template search.
- Dedicated stored-template management list.
- SQLite-backed favorite and popup-enabled toggles.
- Editable prompt preview.
- Copy and share actions.
- Vitest coverage for pure template logic.

After the pivot, these should be preserved where useful but refactored into the full-app management surface over time.

Stale or transitional behavior:

- The earlier React Native selected-text contextual workflow UI and native module bridge have been removed; `ACTION_PROCESS_TEXT` routes to the native popup.
- React Native copy/share remains available in the full app shell for local prompt drafts; native popup copy/share is available for generated popup prompts.
- React Native has a stored-template management list for viewing templates, toggling favorite/popup-enabled state, creating/editing local templates, and duplicating/deleting local template rows. Reorder UI does not exist yet.
- Shared SQLite template storage exists, the native popup reads popup-enabled templates from it, and the React Native management shell can update favorite and popup-enabled template state.
- The native popup keeps temporary hardcoded Kotlin templates as fallback when shared storage is missing, unreadable, or has no enabled readable rows.
- The native AI-focused handoff picker detects installed ChatGPT, Claude, and Gemini apps before showing target-specific buttons. ChatGPT handoff uses safe copy-open fallback; Claude/Gemini remain UI-only placeholders when detected.

## Validation Expectations

### Automated Checks

For TypeScript or React Native changes:

- `npm run typecheck`
- `npm run lint`
- `npm run test`

For native Android changes:

- Run the smallest relevant Android build check, for example Gradle assemble, when feasible.
- Run `npm run e2e -- <flow>` for Maestro coverage on an installed development build; native popup flows require launching the local `ACTION_PROCESS_TEXT` adb intent before the assertion flow.
- Do not use Expo Go as validation.
- Do not claim emulator/device validation unless actually performed.

### Manual Android Validation

Native validation must happen with an Android emulator or physical Android device.

Test selected-text entry from supported apps where available. Manual validation shows source-app exposure is app-dependent: Chrome, Firefox, Samsung Internet, Brave, Edge, and a plain text editor exposed `Prompt Actions` on a physical Pixel 10; Wikipedia, Gmail, and Google Keep did not show it; Messages, Google Docs, PDF readers, and Reddit did not expose the desired standard selected-text context menu in the tested flow.

Expected after native popup implementation:

- Prompt Actions appears in supported selected-text menus. Not every Android app exposes `ACTION_PROCESS_TEXT` actions.
- Tapping Prompt Actions opens the native dialog-style popup.
- Selected text from `Intent.EXTRA_PROCESS_TEXT` is received correctly.
- Empty/missing selected text does not crash.
- Long selected text remains readable in a bounded scrollable preview and does not break the popup.
- Template selection generates the expected prompt.
- Copy copies the full prompt.
- Share sends the full prompt.
- AI-target handoff uses safe fallback behavior.
- Normal launcher startup still opens the React Native full app.
- No selected text is sent over the network automatically.

### Existing Manual Validation Record

The original MainActivity selected-text spike was manually validated on Android emulator `13.5_Freeform_API_33` with Metro running. It confirmed:

- Prompt Actions appeared in the selected-text context menu.
- Tapping it opened the app.
- Selected text reached the React Native debug shell that existed during the superseded spike.
- Cold start worked with Metro running.
- Already-running updates worked.

This validates the old selected-text bridge spike only. Task 012 popup shape and dismiss behavior were later manually reported as verified, but emulator/device and source-app details were not recorded in this document. Task 013 selected-text received, empty-state, and long-preview behavior was manually reported as verified on a Pixel 8 emulator.

Task 021 consolidated native popup manual validation in `docs/MANUAL_TEST_RESULTS.md`. A physical Pixel 10 pass reported that the full native popup flow works when `Prompt Actions` appears, app-icon launch opens the React Native full app, cold start and already-running selected-text flows pass, whitespace-only text shows the no-selected-text state, multiline text works through the popup flow, and Back/outside-tap dismissal pass. Task 022 manual validation later reported the selected-text preview scrolls in a bounded box, remains scrollable after generated prompt content appears, and generated prompt preview scrolling works. Device/source-app details were not separately recorded for the Task 022 pass.

## Implementation Sequence Recommendation

The initial MVP sequence through native popup, shared SQLite storage, React Native management/history/settings, documentation, and native reproducibility has been completed through task `042`.

Future work should follow `docs/IMPLEMENTATION_PLAN.md`, starting with task `043` docs/status sync, task `044` baseline validation, and native popup audit/refactor tasks before Kotlin UI polish.

## Known Gaps

- A minimal dialog-style native popup Activity shell exists and is routed from `ACTION_PROCESS_TEXT`; manual verification was reported for popup shape and dismiss behavior, but device/source-app details are not recorded.
- Native selected-text empty-state handling and bounded scrollable preview exist; Task 013 manual validation was reported on a Pixel 8 emulator, and Task 022 manual validation was user-reported as passed, but Task 022 device/source-app details are not separately recorded.
- The native popup reads enabled templates from shared SQLite storage and falls back to hardcoded Kotlin templates when storage is unavailable; Task 027 documented a user-reported manual pass that app/shared templates render in the popup, but device/source-app details were not separately recorded for that user report.
- Native Kotlin `{{selection}}` rendering is used for both stored shared templates and fallback hardcoded templates; Task 027 did not separately record prompt-generation/copy/share payload checks with a clearly distinguished shared-storage template row.
- Native copy and More apps/share actions exist for generated prompts in the popup.
- An AI-focused handoff picker exists with installed-target detection for ChatGPT, Claude, and Gemini. ChatGPT handoff uses safe copy-open fallback; Claude/Gemini remain UI-only placeholders when detected.
- React Native-side shared template storage foundation exists with `expo-sqlite`, and the React Native management shell has a user-reported-passing runtime smoke action for initialization/read/idempotency checks.
- React Native product template-management now includes a dedicated stored-template management list, persisted favorite and popup-enabled toggles, create/edit template UI, and duplicate/delete actions backed by shared SQLite. Reorder UI does not exist yet.
- React Native local history storage helpers, the `prompt_history` table, a full-app local source-text prompt generation path, and a full-app history section exist. The history section reads local entries, supports explicit save/copy/delete/clear actions, and intentionally does not auto-save from app launch, text input, template selection, copy/share, or native popup use.
- React Native persisted settings now include a history-enabled toggle, local enabled/disabled settings for ChatGPT, Claude, and Gemini handoff targets, and an explicit reset action for bundled default templates. The native popup reads the AI target enabled settings through shared SQLite when available and can reflect reset default templates through the existing SQLite template read path.
- `docs/adr/2026-06-03-use-mainactivity-for-android-process-text-entry.md` is superseded by the native popup ADR and remains only as historical spike context.
- Native Android reproducibility is covered by the local config plugin registered in `app.json`; future native popup changes must keep checked-in Android files and `plugins/android/` templates aligned.

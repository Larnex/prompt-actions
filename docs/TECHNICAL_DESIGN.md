# Technical Design

## Current foundation

Prompt Actions is currently a minimal Android-only Expo TypeScript app configured for Expo development builds.

Current tooling:

- Package manager: npm.
- Root lockfile: `package-lock.json`.
- App framework: Expo SDK 56 with React Native and TypeScript.
- Development-build dependency: `expo-dev-client`.
- Clipboard dependency: `expo-clipboard` for supported async clipboard writes.
- Validation scripts: `npm run typecheck`, `npm run lint`, and `npm run test`.
- Android run script: `npm run android`, mapped to `expo run:android`.
- Unit test runner: Vitest for pure TypeScript logic tests.

## Platform scope

The MVP is Android-first. `app.json` limits Expo platforms to Android for the current foundation.

## Native Android status

Native Android selected-text behavior is implemented as an initial spike through `MainActivity`.

Native Android project files now exist under `android/`. `android/app/src/main/AndroidManifest.xml` adds an `ACTION_PROCESS_TEXT` / `text/plain` intent filter to `.MainActivity`. `android/app/src/main/java/com/promptactions/app/MainActivity.kt` reads process-text intents on cold start and `onNewIntent`. `ProcessTextHandoffModule.kt` and `ProcessTextHandoffPackage.kt` expose the latest handoff to React Native.

## Android `ACTION_PROCESS_TEXT` handoff design

### Entry intent

The selected-text spike should register one Android activity entry for Android's process-text action:

- Action: `android.intent.action.PROCESS_TEXT` (`Intent.ACTION_PROCESS_TEXT`).
- Category: `android.intent.category.DEFAULT`.
- MIME type: `text/plain`.
- Payload extra: `Intent.EXTRA_PROCESS_TEXT`.
- Read-only hint extra: `Intent.EXTRA_PROCESS_TEXT_READONLY`.

The MVP should read `Intent.EXTRA_PROCESS_TEXT` as a `CharSequence` and convert it to a plain string before passing it to React Native. Rich text spans are not needed for the MVP. `Intent.EXTRA_PROCESS_TEXT_READONLY` should be captured as metadata for debugging/future behavior, but the MVP should not attempt to replace the selected text in the source app.

The process-text activity must be user-visible enough that selecting the action clearly opens Prompt Actions. It should not silently process text in the background.

### Manifest and Expo approach

The implementation should use an Expo development build, not Expo Go. Expo Go cannot validate process-text manifest/activity behavior.

Implemented native path:

1. Android native files were generated with Expo prebuild for Android.
2. The process-text intent filter is attached to `MainActivity`, following the ADR decision.
3. Native handoff parsing is isolated to `MainActivity` and `ProcessTextHandoffModule`.
4. The implementation is currently a direct native project change, not a config plugin. If prebuild regeneration becomes part of the workflow, this should be converted to a config plugin or otherwise made reproducible.

The manifest intent filter is specific to `ACTION_PROCESS_TEXT` and `text/plain`; no broad share/deep-link filters were added for the selected-text spike.

### Native-to-React-Native data contract

React Native receives a small local object representing the latest process-text handoff:

- `selectedText: string`
- `isReadOnly: boolean`
- `receivedAt: string`
- `source: "android-process-text"`

This object stays in local in-memory React Native state for the selected-text spike. It is not persisted, uploaded, or sent to third-party services.

### Cold start behavior

When Prompt Actions is not running and Android starts it from selected text:

1. `MainActivity` reads the launch intent.
2. `MainActivity` extracts `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY`.
3. `ProcessTextHandoffModule` stores the latest handoff until React Native asks for it.
4. The React Native debug shell calls `getInitialHandoff()` and displays the selected text or a safe empty-state message.

The normal launcher path still has no process-text payload and should show the empty state.

For the current Expo development-build spike, cold-start validation requires Metro to be running so the dev client can load the JavaScript bundle. If Metro is not running, the Expo development build menu may open instead of the React Native debug shell.

### Already-running behavior

When Prompt Actions is already running and receives another process-text intent, `MainActivity.onNewIntent` uses the same parsing path as cold start and sends a `ProcessTextHandoffReceived` event to React Native when listeners are active.

This behavior has been implemented and manually validated on an Android emulator with Metro running during the development-build spike.

### Empty or missing selected text

Missing, empty, or whitespace-only `Intent.EXTRA_PROCESS_TEXT` must not crash the app. React Native should show a clear local empty state such as "No selected text received" and keep the app usable from normal launch.

Long selected text should be displayed in a scrollable or otherwise non-breaking UI during the spike.

### Privacy and network constraints

Selected text must remain on-device during process-text receipt and display. The selected-text spike must not add:

- backend calls;
- telemetry or analytics;
- OpenAI API calls;
- direct ChatGPT automation;
- cloud sync;
- broad or unjustified Android network permissions.

The only future ways selected text may leave the device are explicit user actions such as copy/share/open handoff, which are not part of the process-text spike.

### Validation expectations

Native validation must happen with an Android emulator or physical Android device. The development-build spike was manually validated on Android emulator `13.5_Freeform_API_33` with Metro running, including cold start and already-running updates. Manual validation should check these items again when behavior changes:

- Prompt Actions appears in supported selected-text menus.
- Tapping the action opens the app.
- Selected text from `Intent.EXTRA_PROCESS_TEXT` is visible in React Native.
- Empty/missing text shows the safe fallback.
- Cold start works.
- Already-running app behavior is checked and documented.
- Normal launcher startup still works.
- No selected text is sent over the network and no telemetry is added.

Expo Go must not be used as proof for this integration.

## Template engine status

Local default templates are defined in TypeScript under `src/features/templates/`. The current template model follows the PRD fields for default templates and uses PRD categories: Reading, Study, Writing, Thinking, Coding, and Translation.

The MVP template engine currently supports only the exact `{{selection}}` variable. Interpolation is pure TypeScript, replaces every `{{selection}}` occurrence, and preserves selected-text whitespace and line breaks. Whitespace-only selected text returns an explicit `empty-selection` result for future UI handling.

Template interpolation has focused Vitest unit coverage. A simple grouped template picker is implemented in the current app shell and displays generated prompts inline in memory. Template search and favorites UI are implemented locally in memory; favorites are not persisted. Editable prompt preview is implemented locally in memory with a multiline React Native input. Copy and share handoff actions use the current edited prompt only when the user explicitly taps them. Persistence, history, and ChatGPT handoff are not implemented yet.

## Privacy constraints

Selected text must remain local unless the user explicitly copies or shares content into another app. The current foundation and template engine add no backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, or direct ChatGPT automation.

## Storage status

No local storage layer is implemented yet. Storage decisions for templates and history remain future work and should be documented before persistence is added.

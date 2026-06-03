# Technical Design

## Current foundation

Prompt Actions is currently a minimal Android-only Expo TypeScript app configured for Expo development builds.

Current tooling:

- Package manager: npm.
- Root lockfile: `package-lock.json`.
- App framework: Expo SDK 56 with React Native and TypeScript.
- Development-build dependency: `expo-dev-client`.
- Validation scripts: `npm run typecheck` and `npm run lint`.
- Android run script: `npm run android`, mapped to `expo run:android`.

## Platform scope

The MVP is Android-first. `app.json` limits Expo platforms to Android for the current foundation.

## Native Android status

Native Android selected-text behavior is not implemented yet.

There is currently no `android/` directory, no Android manifest change, no custom Activity, and no `ACTION_PROCESS_TEXT` intent filter.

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

Preferred implementation path for the next native task:

1. Generate or update Android native files through the Expo development-build/prebuild workflow.
2. Add the process-text intent filter to an Android activity dedicated to this handoff, or to the main activity if a dedicated activity creates unnecessary complexity.
3. Keep native changes isolated and document the exact manifest/activity files changed.
4. If native changes need to survive prebuild regeneration, add a config plugin only when the direct native change is proven and the required manifest/activity shape is known.

The manifest intent filter should be specific to `ACTION_PROCESS_TEXT` and `text/plain`; do not add broad share/deep-link filters for this spike.

### Native-to-React-Native data contract

React Native should receive a small local object representing the latest process-text handoff:

- `selectedText: string`
- `isReadOnly: boolean`
- `receivedAt: string`
- `source: "android-process-text"`

This object should stay in local app state/navigation state for the selected-text spike. Do not persist it, upload it, or send it to third-party services in this milestone.

### Cold start behavior

When Prompt Actions is not running and Android starts it from selected text:

1. Native Android reads the launch intent.
2. Native Android extracts `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY`.
3. The selected text is passed into React Native once the JS runtime is ready.
4. The initial React Native screen displays the selected text or a safe empty-state message.

The normal launcher path must still work when no process-text intent is present.

### Already-running behavior

When Prompt Actions is already running and receives another process-text intent, the native implementation should process the new intent through the same parsing path as cold start. If Android launch mode or activity reuse routes the intent to `onNewIntent`, that path must update React Native with the newest selected text instead of keeping stale text.

The next implementation should explicitly test whether the chosen activity setup receives already-running intents through a new activity instance or `onNewIntent`, then document the observed behavior.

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

Native validation must happen with an Android emulator or physical Android device. Manual validation should check:

- Prompt Actions appears in supported selected-text menus.
- Tapping the action opens the app.
- Selected text from `Intent.EXTRA_PROCESS_TEXT` is visible in React Native.
- Empty/missing text shows the safe fallback.
- Cold start works.
- Already-running app behavior is checked and documented.
- Normal launcher startup still works.
- No selected text is sent over the network and no telemetry is added.

Expo Go must not be used as proof for this integration.

## Privacy constraints

Selected text must remain local unless the user explicitly copies or shares content into another app. The current foundation adds no backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, or direct ChatGPT automation.

## Storage status

No local storage layer is implemented yet. Storage decisions for templates and history remain future work and should be documented before persistence is added.

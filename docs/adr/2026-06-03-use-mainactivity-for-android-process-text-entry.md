# ADR: Use MainActivity for Android Process Text Entry

## Status

Superseded by `docs/adr/2026-06-04-use-native-kotlin-contextual-popup.md`.

This ADR remains historical context for the completed Android process-text spike.

## Context

The Android MVP must prove selected text can enter the React Native app through `ACTION_PROCESS_TEXT` and be displayed in Prompt Actions. The project currently uses an Expo development build with no generated `android/` directory yet.

A decision is needed before native implementation: register the process-text intent on the generated React Native `MainActivity`, or add a separate dedicated Activity that receives selected text and hands it off to React Native.

Project constraints:

- The first native task should be a small spike, not a broad native architecture buildout.
- Selected text must be displayed in React Native and remain local.
- Expo Go is not a valid validation target; native changes must be isolated and documented.
- Template CRUD, ChatGPT automation, backend, telemetry, and iOS behavior are out of scope.

## Options Considered

- Add `ACTION_PROCESS_TEXT` handling to `MainActivity`.
  - `MainActivity` already hosts the React Native UI that must display selected text.
  - Cold-start and already-running intent handling can be implemented in one Activity path.
  - This keeps the spike smaller and avoids forwarding selected text between native Activities.

- Add a dedicated `ProcessTextActivity`.
  - This isolates the Android menu entry from normal launcher startup.
  - It may allow more specific labels/themes later.
  - It adds handoff complexity because selected text still needs to reach the React Native host.

- Add a dedicated Activity plus a native module/event bridge.
  - This is flexible, but too much native architecture for the first selected-text spike.

## Decision

Use `MainActivity` for the initial Android `ACTION_PROCESS_TEXT` entry.

The native spike should add a specific `ACTION_PROCESS_TEXT` / `text/plain` intent filter to `MainActivity`, read `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY`, and pass the latest handoff into React Native for display.

Revisit a dedicated Activity only if testing shows `MainActivity` handling cannot reliably support the contextual menu flow, or if future features require separate process-text menu actions or returning replacement text to the source app.

## Consequences

Positive:

- Smallest viable native implementation for the MVP spike.
- Direct path from Android intent to the React Native UI.
- Less native forwarding code to maintain.
- Easier to validate cold-start and already-running behavior in one Activity.

Negative:

- `MainActivity` must distinguish normal launcher startup from process-text startup.
- The selected-text menu entry uses the main app Activity path rather than a specialized Activity.
- If future process-text behavior needs a distinct theme, label, or result-return flow, this decision may need to be revisited.

## Validation

This decision works if:

- Prompt Actions appears in supported Android selected-text menus.
- Tapping the menu entry opens the app through `MainActivity`.
- Selected text from `Intent.EXTRA_PROCESS_TEXT` is displayed in React Native on cold start.
- A new process-text intent updates React Native when the app is already running.
- Normal launcher startup still works when no process-text intent is present.
- Empty or missing selected text shows a safe fallback.
- No selected text is sent over the network and no telemetry, backend, OpenAI API call, or ChatGPT automation is added.

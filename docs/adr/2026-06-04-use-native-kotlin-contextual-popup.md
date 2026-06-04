# ADR: Use Native Kotlin Contextual Popup for Selected-Text Workflow

## Status

Accepted and implemented.

Selected-text `ACTION_PROCESS_TEXT` routing now targets the dedicated native Kotlin popup Activity.

## Context

Prompt Actions has already proven Android selected-text entry through `ACTION_PROCESS_TEXT` routed to React Native `MainActivity`. That spike validates the Android integration, but it opens the full React Native app shell.

The updated PRD requires the selected-text workflow to feel like a lightweight contextual utility: select text, tap `Prompt Actions`, choose a template in a popup, then copy/share or hand off to an AI app. Loading the React Native bridge for this fast path risks slower startup and a heavier full-app feel.

Project constraints:

- Android-first MVP.
- Expo development build is required; Expo Go cannot validate native Android behavior.
- Selected text must remain local unless the user explicitly copies, shares, or hands it off.
- No backend, cloud sync, OpenAI API execution, accessibility automation, or auto-submit behavior.
- React Native should remain useful for full app management screens.

## Options Considered

- Keep `ACTION_PROCESS_TEXT` on React Native `MainActivity`.
  - Preserves the completed spike and existing React Native UI.
  - Feels like a full app launch and depends on React Native startup for the contextual workflow.

- Add a dedicated native Kotlin dialog-style Activity for `ACTION_PROCESS_TEXT`.
  - Keeps the contextual workflow fast and isolated.
  - Lets `MainActivity` remain the full React Native app launcher.
  - Requires Kotlin popup UI, Kotlin template rendering, and later shared storage.

- Build the popup in React Native with modal styling.
  - Reuses TypeScript UI and template code.
  - Still requires React Native bridge startup before the user can act.

## Decision

Use a dedicated native Kotlin dialog-style Activity as the primary `ACTION_PROCESS_TEXT` entry for the selected-text workflow.

Keep React Native `MainActivity` as the normal launcher/full app surface for template management, history, settings, and future configuration. The existing MainActivity process-text spike remains useful reference code but should be superseded for the target contextual UX.

## Consequences

Positive:

- Faster and lighter selected-text experience.
- Better matches the PRD's contextual popup product shape.
- Separates fast native workflow from full React Native management UI.
- Avoids depending on React Native bridge startup for template selection and handoff.

Negative:

- Requires native Kotlin UI and template rendering.
- Requires keeping Kotlin popup rendering behavior aligned with existing TypeScript template logic and shared SQLite template data.
- Requires manifest/activity refactor and manual Android validation.
- Native Android changes must be kept reproducible if Expo prebuild is regenerated.

## Validation

This decision works if:

- `Prompt Actions` still appears in supported Android selected-text menus.
- Tapping it opens a dialog-style native popup, not the full React Native shell.
- The popup receives `Intent.EXTRA_PROCESS_TEXT` and handles empty/missing text safely.
- At least three local templates render in the popup and generate prompts with `{{selection}}`.
- Copy/share and AI handoff fallbacks work without auto-submit.
- Normal launcher startup still opens the React Native full app.
- Manual validation is completed on an Android emulator or physical device.
- No selected text is sent to a backend, telemetry service, or model API automatically.

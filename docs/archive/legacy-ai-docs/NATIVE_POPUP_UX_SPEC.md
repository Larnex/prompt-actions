# Native Popup UX Spec

## Reference Design

![Native popup template picker design](./assets/native-popup-template-picker-design.png)

Source image saved at:

`docs/assets/native-popup-template-picker-design.png`

## Goal

Polish the Android selected-text flow into a lightweight native popup that feels contextual, fast, and focused.

Target flow:

```text
Selected text
→ Android context menu: Prompt Actions
→ native popup template picker
→ template selected
→ generated prompt + AI handoff choices
→ copy / share / send to selected AI app
```

## Screen 1: Template Picker Popup

### Content

- Dimmed source app behind the popup.
- Rounded dialog-style card anchored around the lower/middle part of the screen.
- Header row:
  - app/action icon
  - title: `Prompt Actions`
  - subtitle: `Choose a prompt template`
- Selected text preview:
  - light highlighted container
  - preserves line breaks
  - bounded height for long selected text
  - scrollable when needed
- Compact template list:
  - icon tile
  - template title
  - one-line description
  - trailing chevron
  - dividers between rows
- Bottom action:
  - `Manage templates`
  - opens the full React Native app template management surface

### Template examples from design

- Simple terms — Explain it in clear, easy-to-understand language.
- Summarize — Give me a concise summary of the key points.
- Critique — Analyze strengths, weaknesses, and implications.
- Translate — Translate the text into another language.
- Study notes — Create organized notes for studying.
- Explain historically — Explain the historical context and significance.

## Screen 2: Generated Prompt / Handoff Popup

After selecting a template, the popup should transition to a handoff state.

### Content

- Header should make clear that the prompt is ready.
- Generated prompt preview:
  - bounded height
  - scrollable when long
  - generated from selected text using `{{selection}}`
- AI target list:
  - only show installed/enabled AI chatbot targets when possible
  - target examples: ChatGPT, Claude, Gemini
  - each target requires explicit user tap
- Bottom actions:
  - `Copy Prompt`
  - `Share`

## Behavior Rules

- Selected text must not leave the device automatically.
- No backend, telemetry, model API, or cloud sync should be introduced for this flow.
- No auto-submit into AI apps.
- AI handoff is user-initiated only.
- Prefer documented Android intents and safe fallbacks.
- If direct AI handoff is unavailable, keep copy/share available.
- Normal app icon launch should still open the React Native full app.
- `Manage templates` should open the React Native app, not mutate templates inside the popup.

## Empty / Long Text States

### Empty selected text

- Show a short empty-state message.
- Disable or hide template actions that require source text.
- Keep `Manage templates` available.

### Long selected text

- Keep selected text preview bounded and scrollable.
- Keep template list and bottom actions reachable.
- Do not truncate the actual text used for prompt generation.

## Implementation Notes

- Keep this popup Kotlin-first.
- Keep business logic separated from native view construction where practical:
  - process-text parsing
  - template loading
  - template rendering
  - AI target detection
  - handoff actions
- Use shared SQLite templates when available.
- Fall back to safe hardcoded templates if storage is unavailable or empty.

# Product Seed: Prompt Actions

Lightweight human-controlled product seed.

## Core idea

Prompt Actions helps an Android user turn selected text from any app into a reusable AI-ready prompt.

Basic flow:

1. User selects text in another Android app.
2. Android shows a `Prompt Actions` contextual menu action.
3. User taps it.
4. The app receives the selected text.
5. User chooses or applies a prompt template.
6. The app generates a prompt locally.
7. User explicitly copies, shares, or opens an AI app/handoff target.

## Non-negotiable constraints

- Android-first.
- Local-first.
- Selected text must stay on device unless the user explicitly copies, shares, or opens another app.
- No backend by default.
- No telemetry by default.
- No model API execution by default.
- No auto-submit into ChatGPT/Claude/Gemini/other AI apps.
- User remains in control of final prompt and handoff.

## Decisions to re-open before new product work

Ask the user before assuming:

- Whether the fast selected-text flow should remain a native popup or change shape.
- Which templates are default and how opinionated they should be.
- Whether history exists, when prompts are saved, and whether saving is automatic or explicit.
- Whether template management is simple or advanced.
- Which AI handoff targets matter.
- Whether favorites/categories/search are important for MVP.
- How polished the UX must be before shipping/demo.
- Whether any current React Native screens should be kept, redesigned, or removed.

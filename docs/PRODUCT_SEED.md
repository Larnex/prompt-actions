# Product Seed: Prompt Actions

This is the lightweight human-controlled seed for future `/grill` / planning sessions.

Treat archived docs as historical reference only. Do not use them as authoritative PRD/specs unless the user explicitly asks to revive a specific detail.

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

## Current implementation reality

- This repo currently contains an Expo React Native Android app with checked-in native Android code.
- Selected-text entry is implemented through Android `ACTION_PROCESS_TEXT`.
- A native Kotlin popup currently owns the fast selected-text flow.
- React Native currently owns template/history/settings management surfaces.
- Local validation, Android build scripts, and Maestro smoke tests exist.

These implementation facts are useful context, not permanent product decisions.

## Decisions to re-open in future grill sessions

Future PRD/spec work should ask the user before assuming:

- Whether the fast selected-text flow should remain a native popup or change shape.
- Which templates are default and how opinionated they should be.
- Whether history exists, when prompts are saved, and whether saving is automatic or explicit.
- Whether template management is simple or advanced.
- Which AI handoff targets matter.
- Whether favorites/categories/search are important for MVP.
- How polished the UX must be before shipping/demo.
- Whether any current React Native screens should be kept, redesigned, or removed.

## Workflow rule

For any new product direction:

1. Start from this seed.
2. Grill the user with focused questions.
3. Produce a new user-approved PRD/spec.
4. Break it into small accepted vertical task cards.
5. Implement only accepted tasks.

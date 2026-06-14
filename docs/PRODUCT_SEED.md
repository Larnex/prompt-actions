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

## MVP direction

Prompt Actions should be templates-first.

The MVP has two surfaces:

1. Native Android selected-text popup
   - Remains the fast selected-text flow.
   - The popup uses a single-screen flow ordered as prompt templates, selected text, generated-prompt preview, then handoff options.
   - User chooses a prompt template when more than one template is enabled for the popup.
   - If exactly one prompt template is enabled for the popup, the native popup can preselect it and collapse or skip the template choice UI.
   - If exactly one prompt template and one enabled installed AI handoff target are available, the native popup shows a compact preview with one primary “Open {target}” action.
   - App shows a generated-prompt preview before any handoff.
   - User can explicitly Copy, Share, or hand off to a functional installed AI app target.
   - Visible AI targets must work; do not show placeholder targets.
   - Supported installed AI handoff targets are enabled by default, and Settings can hide/show them.
   - Users can hide all AI handoff targets; the native popup still offers Copy and Share.
   - If exactly one AI handoff target is enabled and installed, the preview can emphasize that target, but must not open it without an explicit user action from the preview.
   - MVP targets: ChatGPT, Claude, and Gemini when functional handoff is implemented and the apps are installed.

2. React Native management app
   - Opens to Templates as the home screen.
   - No bottom-tab shell for MVP.
   - Settings is a secondary screen reachable from the Templates settings action.
   - Settings lets the user manage which AI handoff targets appear in the native popup.
   - Settings shows supported-but-uninstalled AI handoff targets as disabled “Not installed” options.
   - Shows a single searchable template list.
   - Each template row has an inline popup visibility toggle.
   - New prompt templates are shown in the selected-text popup by default; users can hide them from the template list.
   - Users can hide all templates from the popup; the native popup then shows its empty-template state and Manage Templates action.
   - Add/edit template opens a separate full-screen flow, not an inline editor.
   - Template editor fields: title and prompt body only.
   - Bundled defaults and user-created templates behave as normal local templates.
   - Reset bundled defaults belongs in the Settings screen as a recovery action, and restores bundled defaults while keeping custom templates.

Deferred from MVP:

- History / saved generated prompts.
- Favorites and categories.
- Placeholder AI targets.

## Decisions to re-open before future product work

Ask the user before assuming:

- Whether History should return, what job it serves, and whether saving is explicit or automatic.
- Whether favorites/categories or richer template organization are important.
- Whether default templates should be changed, trimmed, or made more opinionated.
- Whether the fast selected-text flow should change away from the native popup.
- Whether any handoff should go beyond explicit user-controlled copy/share/open behavior.

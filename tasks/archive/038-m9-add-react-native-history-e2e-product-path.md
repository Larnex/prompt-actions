# Task 038: Add React Native History E2E Product Path

## Goal

Add a non-backdoor React Native product path for local prompt generation from user-entered text, then automate save/copy/delete/clear local history flows with Maestro.

## Context

This belongs to Milestone 9: Local History and Settings. Tasks 033-035 added local history storage, the React Native history section, and history-enabled settings. Task 037 documented that React Native history save/copy/delete/clear flows were not automated because clean React Native launcher startup no longer receives selected text after the native popup pivot.

The current app still includes a React Native prompt picker and preview. This task should make that existing full-app surface testable through an explicit user-facing local text entry path instead of hidden debug seed buttons or test-only storage fixtures.

Preserve:

- Android selected-text routing to the native Kotlin popup.
- Local-first privacy constraints.
- Explicit save-to-history behavior only.
- Existing native popup Maestro flows and template-management flows.

## Scope

### In Scope

- Add an explicit React Native full-app input for local prompt source text when no Android process-text handoff is active.
- Use that local input only for the React Native template picker/prompt preview/history path.
- Keep Android process-text handoff text as the active source when it exists.
- Make prompt generation, explicit Save to history, copy history item, delete one history item, and clear all history reachable by test IDs/accessibility labels.
- Add one focused Maestro flow for React Native history save/copy/delete/clear behavior.
- Update `e2e/maestro/README.md` to describe the new history flow and remove/replace the stale manual-only history limitation.
- Update `docs/TECHNICAL_DESIGN.md` with a concise note that React Native now has a user-facing local source-text path for prompt preview/history E2E.

### Out of Scope

- Native Kotlin popup history writes.
- Changing Android manifest/activity routing.
- Automatically saving on template selection, copy, share, app launch, or native popup use.
- Hidden test-only seed buttons, deep-link backdoors, direct SQLite fixtures from Maestro, or test-only product modes.
- Navigation/router setup or broad app-shell redesign.
- Search/filtering/editing history entries.
- Adding dependencies.
- Adding backend, accounts, cloud sync, telemetry, analytics, OpenAI/model API calls, model execution, auto-submit, accessibility automation, iOS behavior, broad Android permissions, secrets, or local environment changes.

## Allowed Files

- `App.tsx`, inspect first; add the local source-text state/input and wire existing prompt generation/history only.
- `e2e/maestro/`, inspect first; add exactly one focused history flow and reuse shared startup setup.
- `e2e/maestro/README.md`, update flow list, coverage, run instructions, and remaining limitations only as needed.
- `docs/TECHNICAL_DESIGN.md`, update only for concise status/validation notes.
- `tasks/038-m9-add-react-native-history-e2e-product-path.md`.

## Forbidden Files

- `android/` implementation files.
- `ios/`.
- `app.json` or `app.config.ts`.
- `package.json` and `package-lock.json`, except for inspection; do not add dependencies or scripts.
- `docs/PRD.md`.
- `docs/IMPLEMENTATION_PLAN.md`.
- `docs/adr/`, unless implementation findings contradict the SQLite ADR.
- Backend, telemetry, analytics, OpenAI, secret, token, or local environment files.

## Implementation Notes

- Read `AGENTS.md`, this task file, `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, and `e2e/maestro/README.md` before editing.
- Use TypeScript and avoid `any`.
- Prefer the safest MVP product path: a visible local text input in the React Native shell with copy explaining it is for composing prompts in the full app when not launched from selected text.
- The effective prompt source text should be:
  - Android process-text handoff text when `hasSelectedText(handoff)` is true.
  - Otherwise the trimmed/non-empty React Native local source input.
- Do not persist local source text by itself. It may be saved inside history only after the existing explicit Save to history action.
- When the source text changes, stale generated prompt state should not be reused for history actions.
- Keep current native popup behavior untouched.
- Maestro should use the visible local source-text input, choose a real template, save the generated prompt, copy it from history, delete one entry, save again, then clear all history with confirmation.
- If clipboard verification is not reliable in Maestro, assert the local copy status message instead of reading system clipboard contents.

## Acceptance Criteria

- [ ] React Native full app exposes a visible local source-text input for prompt preview/history when no process-text handoff is active.
- [ ] Android process-text handoff text remains preferred over local source text when present.
- [ ] Template selection can generate a prompt from the local source text in the React Native full app.
- [ ] Save to history remains explicit and does not run on app launch, text input, template selection, copy, share, or native popup use.
- [ ] Saved history entries show the generated prompt and source template information.
- [ ] User can copy a saved history prompt and receives local success feedback.
- [ ] User can delete one saved history entry.
- [ ] User can clear all history entries through explicit confirmation.
- [ ] A focused Maestro flow automates React Native history save/copy/delete/clear through visible product UI, without hidden seed/backdoor/SQLite fixture setup.
- [ ] `e2e/maestro/README.md` documents the new flow, how to run it, and any remaining E2E limitations.
- [ ] `docs/TECHNICAL_DESIGN.md` documents the React Native local source-text path concisely.
- [ ] No native Android behavior change, backend, cloud sync, telemetry, model execution, auto-submit, dependency, or iOS behavior is added.

## Commands To Run

- Inspect `package.json` first.
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- If an emulator/device with the development build and Metro is available, run:
  - `npm run e2e -- e2e/maestro/history-save-copy-delete-clear.yaml`

## Manual Test Checklist

- Do not claim manual device/emulator validation unless actually performed.
- In a development build launched normally, enter local source text, choose a template, and verify prompt preview appears.
- Tap Save to history and verify a history card appears.
- Copy the saved prompt and verify success feedback appears.
- Delete one history item and verify it disappears.
- Save another prompt, request clear all, cancel once, then confirm clear all and verify the empty state returns.
- Verify simply typing source text and selecting a template does not create history until Save to history is tapped.
- Verify selected-text/native popup routing is unchanged if manually tested.

## Risks

- A local source-text input could be mistaken for automatic history capture; copy must state saves remain explicit and local.
- The new input must not override real Android process-text handoff text.
- E2E selectors on repeated history actions can target the wrong card if the flow leaves extra state; use `clearState` startup and deterministic text.
- Long screens may require careful Maestro scrolling to reach prompt preview and history controls.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. E2E/manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

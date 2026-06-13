# Task 002: Add Selected Text Debug Display Shell

## Goal

Add a minimal React Native app shell that can display a selected-text handoff object or a safe empty state, without implementing native Android `ACTION_PROCESS_TEXT` yet.

## Context

Task 000 initialized the Expo TypeScript development-build foundation. Task 001 documented the Android process-text handoff design, and the ADR chose `MainActivity` for the initial process-text entry. Before native Android intent handling is added, the React Native UI needs a small debug display target so the native spike can prove that selected text reached the app.

## Scope

### In Scope

- Add a small TypeScript model for an Android process-text handoff.
- Add a simple local app state path for a currently received handoff, using static placeholder or empty state data only.
- Update the minimal app screen to show:
  - app title;
  - selected text preview area;
  - empty state when no selected text is present;
  - basic metadata display if a handoff object exists, such as read-only and received time.
- Keep the UI simple, scrollable for long text, and suitable for native spike validation.
- Keep all data local and in-memory.
- Add or update docs only if the debug shell behavior needs concise explanation.

### Out of Scope

- Android `ACTION_PROCESS_TEXT` manifest changes.
- Native Android `MainActivity` intent parsing or bridge implementation.
- Generated `android/` files.
- Template picker, templates, prompt generation, prompt preview, copy/share, ChatGPT handoff, storage, history, or settings.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, or third-party text submission.
- Persistence of selected text.
- iOS behavior.
- New dependencies.

## Allowed Files

- `App.tsx`
- `src/` files for local types/components/helpers, inspect first
- `README.md` only if a concise note is needed
- `docs/DEBUGGING.md` only if validation notes need a small update
- `docs/TECHNICAL_DESIGN.md` only if the in-memory React Native handoff shape changes from the documented design

## Forbidden Files

- `android/`
- `ios/`
- `app.json` or `app.config.ts` unless required only to fix a validation issue discovered during inspection
- `package.json`
- Package-manager lockfiles
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Template, storage, history, backend, telemetry, analytics, OpenAI API, or ChatGPT automation files
- Secret, token, credential, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: use TypeScript, avoid `any`, keep changes small, preserve privacy, and do not add backend/cloud/API/telemetry behavior.
- Read `docs/TECHNICAL_DESIGN.md` before editing. Use its native-to-React-Native data contract as the target shape:
  - `selectedText: string`
  - `isReadOnly: boolean`
  - `receivedAt: string`
  - `source: "android-process-text"`
- This task should not receive real Android intents. Use `null` or clearly labeled local placeholder/debug data only.
- The empty state should make it clear that Android selected-text integration is not implemented yet.
- Long selected text should not break the screen; use a scrollable container or preview area.
- Keep selected text in memory only. Do not persist to storage and do not send it over the network.
- Do not introduce navigation or state-management dependencies for this shell.
- The next native spike should be able to replace the placeholder/null handoff source with real native data.

## Acceptance Criteria

- [ ] The app has a typed local handoff shape compatible with `docs/TECHNICAL_DESIGN.md`.
- [ ] The app screen displays a clear empty state when no selected text is present.
- [ ] The app screen can display selected text from an in-memory handoff object if one is provided locally.
- [ ] Long selected text is displayed without breaking the screen layout.
- [ ] The UI text clearly avoids claiming Android selected-text integration is implemented.
- [ ] No native Android files, generated native directories, dependencies, storage, backend, telemetry, OpenAI API, or ChatGPT automation are added.
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.

## Commands To Run

Inspect `package.json` first. Expected commands:

- `npm run typecheck`
- `npm run lint`

Optionally run `npm run start` if useful for local visual validation. Do not claim emulator/device testing unless actually performed.

## Manual Test Checklist

- [ ] Start the app locally if tooling is available.
- [ ] Confirm the screen shows the Prompt Actions title.
- [ ] Confirm the empty state says no selected text has been received yet.
- [ ] If a local placeholder handoff is temporarily enabled for inspection, confirm selected text and metadata display correctly, then leave the app in the intended task-scoped state.
- [ ] Confirm the screen does not claim Android `ACTION_PROCESS_TEXT` is implemented.
- [ ] Confirm no Android selected-text menu behavior is claimed or tested in this task.
- [ ] Confirm no backend, telemetry, cloud sync, OpenAI API, or ChatGPT automation behavior is present.

## Risks

- The debug shell could accidentally grow into product UI before the native spike is proven.
- Placeholder data could be mistaken for real selected-text integration if not clearly labeled or removed.
- Adding state-management or navigation dependencies too early could create avoidable churn.
- Long text display may be insufficient if not tested with realistic long selected text.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

# Task 003: Implement Android Process Text MainActivity Spike

## Goal

Prove Android selected text can open Prompt Actions through `ACTION_PROCESS_TEXT` and display the selected text in the React Native debug shell.

## Context

Task 001 documented the Android process-text handoff design, Task 002 added the selected-text debug display shell, and the ADR chose `MainActivity` for the initial process-text entry. This task implements the native Android spike required by Milestone 1.

## Scope

### In Scope

- Generate or update Android native project files for an Expo development build.
- Add a `MainActivity` `ACTION_PROCESS_TEXT` intent filter for `text/plain`.
- Read `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY` from `MainActivity`.
- Pass the latest handoff into React Native for cold start and already-running app cases.
- Display selected text, read-only metadata, and received time in the existing debug shell.
- Handle empty or missing selected text without crashing.
- Document native files changed and validation status.

### Out of Scope

- Template picker, templates, prompt generation, preview, copy/share, ChatGPT handoff, storage, history, settings, backend, telemetry, analytics, OpenAI API calls, direct ChatGPT automation, iOS behavior, or selected-text persistence.

## Allowed Files

- `android/` generated and modified files, inspect first
- `App.tsx`
- `src/features/processText/`
- `docs/TECHNICAL_DESIGN.md`
- `docs/DEBUGGING.md`
- `README.md` only for concise native-run notes if needed

## Forbidden Files

- `ios/`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/` unless a new decision is required
- Secret, token, credential, backend, telemetry, OpenAI API, storage, template, history, or ChatGPT automation files

## Implementation Notes

- Follow `AGENTS.md`, `docs/TECHNICAL_DESIGN.md`, and `docs/adr/2026-06-03-use-mainactivity-for-android-process-text-entry.md`.
- Use `MainActivity` for the initial process-text entry.
- Intent filter must be specific to `android.intent.action.PROCESS_TEXT`, `android.intent.category.DEFAULT`, and `text/plain`.
- Use `Intent.EXTRA_PROCESS_TEXT` and convert the `CharSequence` to a plain string.
- Capture `Intent.EXTRA_PROCESS_TEXT_READONLY` as metadata only; do not return replacement text to the source app.
- Keep selected text in memory only; do not persist or send it over the network.
- Cold start and already-running intent handling must use the same parsing logic where possible.

## Acceptance Criteria

- [ ] Android manifest/activity setup supports `ACTION_PROCESS_TEXT` for `text/plain`.
- [ ] `MainActivity` reads `Intent.EXTRA_PROCESS_TEXT` and `Intent.EXTRA_PROCESS_TEXT_READONLY`.
- [ ] React Native debug shell displays selected text from a real Android process-text intent.
- [ ] Empty/missing selected text shows a safe fallback and does not crash.
- [ ] Cold start behavior is implemented and checked.
- [ ] Already-running app behavior is implemented or the blocker is documented.
- [ ] Native Android file changes are documented.
- [ ] No backend, telemetry, analytics, OpenAI API, direct ChatGPT automation, iOS behavior, templates, storage, or history are added.
- [ ] `npm run typecheck` passes.
- [ ] `npm run lint` passes.

## Commands To Run

Inspect `package.json` first. Expected commands:

- `npm run typecheck`
- `npm run lint`
- `npm run android`

If Android build or emulator/device validation cannot run, record the exact blocker.

## Manual Test Checklist

- [ ] Run the app on an Android emulator or physical Android device.
- [ ] Select text in a supported app such as Chrome or another text app.
- [ ] Confirm Prompt Actions appears in the selected-text contextual menu where Android supports it.
- [ ] Tap Prompt Actions and confirm the app opens.
- [ ] Confirm selected text appears in the React Native debug shell.
- [ ] Confirm empty/missing selected text fallback is safe if testable.
- [ ] Confirm cold start works.
- [ ] Confirm already-running app behavior updates or is documented as blocked.
- [ ] Confirm normal launcher startup still works.
- [ ] Confirm no selected text is sent over the network and no telemetry/API automation is added.

## Risks

- Expo prebuild may generate broad native project changes.
- MainActivity intent delivery may differ between cold start and already-running app cases.
- Android selected-text menus vary by source app and emulator/device.
- Native bridge/event timing may miss handoffs if JS is not ready.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

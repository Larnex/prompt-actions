# Task 001: Document Android Process Text Handoff Design

## Goal

Expand `docs/TECHNICAL_DESIGN.md` with an implementation-ready Android `ACTION_PROCESS_TEXT` handoff design before native Android code is added.

## Context

Task 000 initialized the Expo TypeScript development-build foundation and added initial technical design notes. The implementation plan requires `docs/TECHNICAL_DESIGN.md` to describe the Android process-text handoff before native implementation. This task prepares the next implementation task by documenting the native intent path, React Native delivery approach, validation strategy, and constraints.

## Scope

### In Scope

- Document the intended Android `ACTION_PROCESS_TEXT` entry path for `text/plain` selected text.
- Document expected manifest or config-plugin approach at a design level.
- Document how selected text should be passed from Android into React Native for cold start and already-running app cases.
- Document empty/missing text handling.
- Document privacy constraints and validation checks for the selected-text spike.
- Document known Expo development-build constraints, including that Expo Go is not a valid validation target.
- Update debugging notes only if validation commands or Android workflow notes need clarification.

### Out of Scope

- Implementing Android manifest changes, activities, native modules, config plugins, or generated `android/` files.
- Implementing selected-text receiving logic in React Native.
- Adding template picker, templates, prompt generation, preview, copy/share, ChatGPT handoff, storage, history, or settings.
- Adding dependencies.
- Running or claiming selected-text manual validation.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, or third-party text submission.
- iOS behavior.

## Allowed Files

- `docs/TECHNICAL_DESIGN.md`
- `docs/DEBUGGING.md` if Android workflow or validation notes need clarification
- `README.md` only if a concise link or wording update is needed for setup/portfolio explanation
- `tasks/001-document-android-process-text-handoff-design.md` only if updating task status notes is explicitly needed during implementation

## Forbidden Files

- `android/`
- `ios/`
- `App.tsx`
- `src/`
- `app.json` or `app.config.ts`
- `package.json`
- Package-manager lockfiles
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/` unless a new ADR is explicitly justified and requested
- Secret, token, credential, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: keep changes small and task-scoped, preserve local-first privacy, and do not add backend/cloud/API/telemetry behavior.
- This is a documentation/design task only. Do not implement native Android behavior.
- Use the current project setup from `docs/TECHNICAL_DESIGN.md`: Expo SDK 56, npm, Android-only platform scope, Expo development build, no existing `android/` directory.
- The PRD requires Android selected-text integration, receiving selected text, and keeping selected text local unless the user explicitly copies or shares it.
- The implementation plan requires the selected-text spike before template CRUD or prompt features.
- The design should be concrete enough for the next task to implement without guessing:
  - expected intent action and MIME type;
  - selected-text extra to read;
  - whether the app should handle read-only/process-text variants;
  - cold-start delivery path into React Native;
  - already-running app delivery path;
  - safe fallback for missing/empty text;
  - manual emulator/device validation checklist;
  - no network submission or telemetry.
- Prefer documented Android and Expo development-build concepts. If exact API details are uncertain, document the uncertainty and the safest MVP assumption instead of inventing behavior.

## Acceptance Criteria

- [ ] `docs/TECHNICAL_DESIGN.md` contains a dedicated Android `ACTION_PROCESS_TEXT` handoff section.
- [ ] The design identifies the expected intent action, `text/plain` MIME type, and selected-text payload source.
- [ ] The design describes cold-start and already-running app behavior targets.
- [ ] The design describes how React Native should expose or consume the received selected text at a high level.
- [ ] Empty or missing selected text behavior is documented.
- [ ] Privacy requirements are documented: no backend, telemetry, analytics, OpenAI API calls, or third-party submission of selected text.
- [ ] Manual Android validation expectations are documented, including emulator/device testing and Expo Go not being sufficient.
- [ ] No product code, native Android files, dependencies, or generated native directories are changed.

## Commands To Run

Inspect `package.json` first. Since this is a documentation-only task, expected validation is:

- `npm run typecheck`
- `npm run lint`

If docs-only changes do not affect TypeScript or lint inputs, still run the commands if available and record the results. Do not run `npm run android` unless the implementer chooses to verify the existing foundation; no native behavior should be claimed from this task.

## Manual Test Checklist

- [ ] Read `docs/TECHNICAL_DESIGN.md` and confirm the next implementer can identify the intended Android process-text entry path.
- [ ] Confirm the documentation does not claim selected-text integration is implemented.
- [ ] Confirm the documentation does not claim Android emulator/device validation was completed.
- [ ] Confirm no `android/` or `ios/` directory was created by this task.
- [ ] Confirm no selected text is sent to a backend, telemetry service, OpenAI API, or other third party by any documented workflow.

## Risks

- The design may over-specify an approach that Expo prebuild/config plugins cannot support cleanly.
- Android process-text behavior can vary by app and Android version.
- Cold-start and already-running intent delivery may require different native handling than initially expected.
- Documentation may accidentally imply completed native functionality if wording is not careful.
- Skipping source/API verification could lead to incorrect implementation guidance.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

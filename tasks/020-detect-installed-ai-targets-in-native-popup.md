# Task 020: Detect Installed AI Targets in Native Popup

## Goal

Render native AI handoff target actions only for AI apps installed on the device, while always keeping `Copy prompt` and `More apps` available.

## Context

Task 018 added UI-only AI target buttons for ChatGPT, Claude, and Gemini. Task 019 implemented ChatGPT handoff with safe package visibility, copy-open fallback, and missing-package feedback. Manual validation confirmed ChatGPT handoff works when installed and shows a not-installed toast when ChatGPT is unavailable.

This task improves the native popup UX by detecting installed AI target apps before showing target-specific handoff buttons. It should make unavailable AI targets less confusing without changing the core fallback behavior. It depends on Task 019 because the first real target-specific handoff and narrow package visibility pattern now exist.

## Scope

### In Scope

- Add a small native installed-target detection path in `ProcessTextPopupActivity`.
- Detect installed AI apps for the current popup handoff targets:
  - ChatGPT
  - Claude
  - Gemini
- Render or enable `Send to <target>` only when the corresponding app is installed and launchable or otherwise has a resolvable supported handoff intent.
- Keep `Copy prompt` visible after prompt generation regardless of installed AI apps.
- Keep `More apps` visible after prompt generation regardless of installed AI apps.
- Preserve existing ChatGPT handoff behavior for installed ChatGPT.
- Preserve safe fallback behavior if an installed-app check becomes stale and launch/share still fails.
- Keep Claude and Gemini target-specific handoff behavior out of scope unless already implemented before this task starts; if still UI-only, installed Claude/Gemini buttons may show guarded `Coming soon` feedback or remain hidden until their handoff is implemented.
- Add only narrow Android package visibility entries for known AI target packages that are actually checked.
- Show concise local empty/unavailable state if no target-specific AI apps are installed, while leaving `Copy prompt` and `More apps` usable.
- Preserve selected-text empty-state behavior.
- Preserve long selected-text and generated-prompt bounded preview behavior.
- Keep `ACTION_PROCESS_TEXT` routed to `ProcessTextPopupActivity` only.
- Keep `MainActivity` as the normal React Native launcher.
- Keep changes native-only and dependency-free.
- Validate Android build.
- If an emulator/device is available, manually validate with ChatGPT installed and uninstalled; validate Claude/Gemini only if available on the test device.

### Out of Scope

- Implementing Claude handoff if it is not already implemented.
- Implementing Gemini handoff if it is not already implemented.
- Adding Perplexity or other new AI targets.
- Configurable AI target settings.
- Persisting installed target state.
- Template CRUD, shared storage, history, or settings.
- React Native UI changes.
- Prompt editing.
- Undocumented deep links.
- Auto-submit or accessibility automation.
- Backend, accounts, cloud sync, telemetry, analytics, OpenAI API calls, model execution, iOS behavior, new dependencies, broad Android permissions, or secret/local environment changes.
- Moving, adding, or duplicating the `ACTION_PROCESS_TEXT` intent filter.
- Removing old React Native handoff spike code.
- Logging selected text or generated prompt contents.

## Allowed Files

- `android/app/src/main/java/com/promptactions/app/ProcessTextPopupActivity.kt`, inspect first
- `android/app/src/main/AndroidManifest.xml`, inspect first; edit only for narrow package visibility entries for checked AI targets
- `android/app/src/main/res/values/strings.xml`, inspect first if adding or changing small user-visible strings
- `docs/TECHNICAL_DESIGN.md`, only for a concise factual status update after implementation
- `docs/DEBUGGING.md`, only for concise validation notes after implementation

Use inspect first if adding any small native helper file not listed above.

## Forbidden Files

- `App.tsx`
- `src/`
- `ios/`
- `package.json`
- Package-manager lockfiles
- `app.json` or `app.config.ts`
- `docs/PRD.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/adr/`
- Storage, history, backend, telemetry, analytics, OpenAI API, secret, token, or local environment files

## Implementation Notes

- Follow `AGENTS.md`: read this task first, inspect existing files before editing, keep changes small, and do not broaden scope.
- Follow `docs/PRD.md`: selected text must stay local unless the user explicitly copies, shares, or hands it off to another app.
- Follow `docs/TECHNICAL_DESIGN.md`: AI handoff should be layered and fallback-driven, with copy/share always available.
- Do not use undocumented deep links to detect or launch AI apps.
- Prefer a tiny Kotlin model for native AI targets, for example an `AiTarget` data class with `id`, `label`, and `packageName`.
- Use Android package manager APIs such as `getLaunchIntentForPackage(...)` and/or `resolveActivity(...)` for documented intents.
- Treat package detection as best-effort. Even if a target appears installed, handoff must still catch `ActivityNotFoundException` and `SecurityException`.
- Keep package visibility narrow. Existing ChatGPT query is `com.openai.chatgpt`. Add only target packages that are checked by code.
- Candidate package names to verify before use:
  - ChatGPT: `com.openai.chatgpt`
  - Claude: verify current Android package before adding a query/check
  - Gemini: verify current Android package before adding a query/check
- If Claude or Gemini package names cannot be confidently verified during implementation, do not add broad queries or guessed behavior. Leave those buttons hidden or keep their current guarded placeholder behavior, and document the gap.
- The installed-target detection should run locally in the Activity and should not persist results.
- After a prompt is generated:
  - show installed and supported target-specific buttons
  - always show `Copy prompt`
  - always show `More apps`
- Before a prompt is generated, handoff controls should remain hidden, disabled, or safely guarded as they are today.
- If no installed target-specific AI apps are available, show a concise message such as `No installed AI apps detected. Use Copy prompt or More apps.`
- Do not automatically open `More apps` when no target app is installed.
- Do not log selected text, generated prompt content, or installed-app lists.
- Do not change `ACTION_PROCESS_TEXT` routing. It should remain registered only on `ProcessTextPopupActivity`.
- Do not change normal app launcher behavior. `MainActivity` remains the React Native full app entry.

## Acceptance Criteria

- [ ] `ProcessTextPopupActivity` detects installed AI target apps locally using documented package manager / intent resolution APIs.
- [ ] Target-specific AI buttons are rendered or enabled only for installed/resolvable target apps.
- [ ] `Copy prompt` is always visible and usable after a non-blank prompt is generated.
- [ ] `More apps` is always visible and usable after a non-blank prompt is generated.
- [ ] If no target-specific AI apps are installed, the popup gives clear local feedback and still offers `Copy prompt` and `More apps`.
- [ ] Existing ChatGPT installed behavior still works.
- [ ] Existing ChatGPT unavailable behavior does not crash and does not automatically open `More apps`.
- [ ] Claude and Gemini do not perform target-specific handoff unless that handoff is explicitly implemented in scope by an existing prior task.
- [ ] Package visibility entries are narrow and limited to packages actually checked by code.
- [ ] No broad package queries, broad permissions, undocumented deep links, auto-submit, accessibility automation, storage, backend, telemetry, OpenAI API, model execution, or iOS behavior is added.
- [ ] Empty or whitespace-only generated prompt content does not enable usable handoff actions and shows simple guarded feedback where relevant.
- [ ] Empty, missing, or whitespace-only selected text still shows the empty-selection state without usable template/copy/share/AI target actions.
- [ ] Long selected text and long generated prompts remain bounded in the popup UI while copy/share/handoff content remains complete.
- [ ] Existing template selection and Kotlin `{{selection}}` rendering behavior still works.
- [ ] Existing Back and outside-tap dismiss behavior still works.
- [ ] Selected text and generated prompts are not logged, persisted, sent to React Native, sent to a backend, sent to telemetry, or sent to any AI/API service except through explicit user-selected handoff/share/copy actions.
- [ ] `ACTION_PROCESS_TEXT` remains registered only on `ProcessTextPopupActivity`.
- [ ] `MainActivity` remains the launcher and keeps its Expo dev-client/deep-link intent filters.
- [ ] Android debug build succeeds.
- [ ] Manual Android validation is either completed and described, or explicitly reported as not run.

## Commands To Run

Inspect `package.json` first if command context is unclear. Expected command:

- `cd android && ./gradlew :app:assembleDebug`

Optional, if native changes may have affected the broader project unexpectedly:

- `npm run typecheck`
- `npm run lint`
- `npm run test`

Use `npm run android` only when installing/running on an emulator or device for manual validation. Do not claim manual Android validation unless it actually happened.

## Manual Test Checklist

On an Android emulator or physical device, if available:

- [ ] Build/install the development build.
- [ ] Launch the app from the app icon and confirm React Native `MainActivity` still opens.
- [ ] Select normal text in a supported app, such as Chrome or another text app.
- [ ] Tap `Prompt Actions` and confirm the native dialog-style popup opens.
- [ ] Generate a prompt with `Summarize`.
- [ ] With ChatGPT installed, confirm `Send to ChatGPT` is shown/enabled and handoff still works.
- [ ] With ChatGPT uninstalled or disabled, confirm `Send to ChatGPT` is hidden/disabled or otherwise unavailable before tapping.
- [ ] With ChatGPT unavailable, confirm `Copy prompt` remains visible and copies the full prompt.
- [ ] With ChatGPT unavailable, confirm `More apps` remains visible and opens Android's chooser with the full prompt.
- [ ] If Claude is installed, confirm its target row follows the implemented behavior for this task.
- [ ] If Claude is not installed, confirm its target row is hidden/disabled or unavailable.
- [ ] If Gemini is installed, confirm its target row follows the implemented behavior for this task.
- [ ] If Gemini is not installed, confirm its target row is hidden/disabled or unavailable.
- [ ] If no target-specific AI apps are installed, confirm the popup still clearly offers `Copy prompt` and `More apps`.
- [ ] Repeat with `Explain in simple terms` and confirm detected target visibility remains correct.
- [ ] Repeat with `Translate` and confirm detected target visibility remains correct.
- [ ] Select text with multiple lines and confirm copy/share/handoff content preserves line breaks.
- [ ] Select a very long text passage and confirm previews remain bounded while copy/share/handoff content remains complete.
- [ ] If possible, launch with missing, empty, or whitespace-only process text and confirm the empty state appears without usable handoff actions.
- [ ] Press Back and confirm the popup dismisses safely.
- [ ] If outside-tap dismissal is implemented on the test device, tap outside the popup and confirm it dismisses safely.
- [ ] Confirm no target detection or handoff uses undocumented deep links, auto-submit, accessibility automation, backend calls, telemetry, OpenAI API calls, or model execution.
- [ ] Confirm no selected text, generated prompt, or installed-app list is logged, persisted, or sent anywhere automatically.
- [ ] If manual testing is not performed, state that clearly.

## Risks

- AI app package names can change and may differ by region, install channel, work profile, or app version.
- Android package visibility rules can make installed-app detection fail unless manifest queries are narrow and correct.
- Hiding unavailable targets may obscure future available options if package names are wrong.
- `resolveActivity` and launch-intent checks can disagree for apps that support sharing but not direct launch, or vice versa.
- Claude and Gemini package names should not be guessed if they cannot be verified during implementation.
- Android behavior varies by API level, OEM, and installed app version.

## Final Response Required From Pi

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

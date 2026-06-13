# Maestro E2E Smoke Tests

These smoke tests are plain Maestro flows under `e2e/maestro/`. React Native scenario flows should be split by behavior and use shared subflows from `e2e/maestro/_shared/` for repeatable setup/actions. Native popup flows only assert the UI after `ProcessTextPopupActivity` has been opened with an Android `ACTION_PROCESS_TEXT` intent.

## E2E Contract

Treat E2E flows as behavioral contracts, not editable scaffolding.

After any E2E failure:

1. Read the Maestro failure artifact.
2. Inspect screenshot/window XML/hierarchy and recent logcat/React Native logs when available.
3. Classify the failure as product bug, test bug, selector bug, timing bug, or setup bug.
4. Only then edit product code or test code.
5. Never delete or weaken an assertion unless replacing it with an equivalent behavioral assertion.

Hard rules:

- Keep each scenario focused on one behavior.
- Avoid chaining validation, create, edit, search, delete, and persistence in one flow unless the whole journey is the behavior under test.
- Use deterministic setup or shared setup helpers.
- Avoid generic repeated testIDs for dynamic rows when a flow needs a specific item.
- Prefer stable behavioral assertions over copy-heavy assertions.
- Prefer asserting a stable post-action state over `waitForAnimationToEnd`.
- Do not add scrolls as blind control flow around failures; use scrolls only when scrollability is part of the behavior or artifacts prove the target is offscreen.
- After two failures in the same E2E flow, stop patching and diagnose from artifacts before editing again.

## Structure

Top-level scenario flows:

- `template-editor-create-edit.yaml` is a legacy broad flow: it resets app state, opens the dev client, validates create errors/warning, creates a template, then edits it. Prefer splitting future editor coverage into focused validation-only, create-only, and edit-only flows.
- `template-editor-duplicate-delete.yaml` resets app state, creates its own prerequisite template, then validates duplicate, cancel delete, and confirm delete.
- `template-reset-defaults.yaml` resets app state, creates a custom template, deletes a bundled default template, cancels and confirms the settings reset action, then verifies the default returns and the custom template remains.
- `history-save-copy-delete-clear.yaml` uses the visible React Native local source-text input to generate a prompt, then validates explicit save, copy, delete, cancel-clear, and confirm-clear history behavior.
- `management-ui-cleanup.yaml` validates the React Native management app shell, bottom tabs for Templates/History/Settings, local draft preview copy, settings AI-target helper copy, and absence of removed Favorites and storage-smoke surfaces.
- `template-editor-popup-sync.yaml` asserts that a previously-created popup-enabled template is visible in the native popup.
- `native-popup-m16-polish.yaml` asserts the Milestone 16 native popup polish smoke path after local adb process-text launch: deterministic fallback template icons are visible, `Manage templates` remains reachable outside row selection, selecting a row reaches generated-prompt handoff actions, visible-back and Android Back return from generated state to template selection, and bottom actions remain reachable with long selected text.
- `native-popup-extra-long-actions.yaml` asserts the focused extra-long selected-text reachability path after local adb process-text launch: selecting a template reaches generated-prompt state and repeated scroll gestures reveal `Copy prompt` and `Share` without tapping handoff actions.
- `process-text-happy.yaml`, `process-text-empty.yaml`, and `process-text-long.yaml` assert native popup states after local adb process-text launch.

Shared subflows:

- `_shared/open-template-management.yaml` clears app state, opens the Expo dev client with Maestro `openLink`, dismisses any Expo development UI, and waits for the template-management root.
- `_shared/dismiss-expo-dev-client-ui.yaml` defensively handles Expo dev-client launcher/menu/onboarding screens if they appear despite the automation deep link.
- `_shared/create-edited-popup-template.yaml` creates the deterministic popup-enabled template used by duplicate/delete setup.

## What they cover

- Non-empty process-text launch opens the native popup.
- Template buttons are visible.
- Selecting a template shows generated prompt UI.
- Copy prompt and More apps actions appear after prompt generation.
- Blank/whitespace process text shows the no-selected-text state.
- Very long process text keeps the popup usable enough to select a template and reach handoff actions after prompt generation.
- Template editor create/edit validation in the React Native full app.
- Template duplicate/delete flows in the React Native full app.
- Reset-default-template behavior from the React Native settings section, including explicit confirmation, cancel, local success status, restored bundled defaults, preserved custom templates, and continued settings toggle usability.
- React Native history behavior through visible product UI: local source text prompt generation, explicit save, copy feedback, delete one, cancel clear, and confirm clear.
- React Native management UI cleanup behavior: the full app opens on Templates, exposes History/Settings through the bottom tab shell, does not expose Favorites, frames local source text as a local draft/preview utility, keeps settings product-facing, and does not show the old storage-smoke debug UI on launch.
- Shared SQLite sync from React Native-created templates to the native popup on the next process-text launch.
- Native popup template ordering is primarily validated by code inspection and Android build checks: shared SQLite reads use `sort_order ASC`, then case-insensitive `title`, then case-insensitive `id` as a deterministic tie-breaker. Existing Maestro native popup flows can confirm expected template rows are visible, but they cannot reliably assert exact relative native row positions without native test IDs.
- Native popup visual color and exact dialog-size polish from task 061 is primarily validated by code inspection/build checks because Maestro cannot assert native drawable colors or dialog dimensions without test IDs or screenshot-diff tooling. `native-popup-m16-polish.yaml` covers the strongest practical smoke behavior around the visual/navigation changes: the smaller popup still exposes template rows, keeps `Manage templates` reachable, transitions to generated prompt state, returns to template selection through both the visible back affordance and Android Back, and keeps Copy/Share reachable for long selected text.

## Authoring Focused Flows

Prefer small flows such as:

- Validation-only: open editor, save blank, assert title/body errors.
- Create-only: start from clean management state, create one deterministic template, assert management root and searchable result.
- Edit-only: seed one deterministic template through a shared helper, edit fields, save, reopen/assert persisted title/category/body/popup visibility state.

Avoid using one flow to create data and then edit the same data unless the task specifically validates persistence across that create/edit journey.

## What they do not cover

- React Native reset-default-template history preservation is not fully automated in the reset flow itself. History save/copy/delete/clear behavior is covered by `history-save-copy-delete-clear.yaml`; reset-specific history preservation remains covered by storage/unit tests and manual development-build validation.
- `management-ui-cleanup.yaml` uses positive assertions for the management shell tabs and replacement management/draft/settings copy plus negative assertions for the old storage-smoke labels at launch. It does not prove those labels are absent from every possible offscreen state.

These tests do not automate selecting text inside source apps such as Chrome, Gmail, or Firefox. Android source-app text-selection menus are app- and OS-dependent, so source-app exposure of `Prompt Actions` remains a manual validation checklist item. Archived historical manual-test notes live at `docs/archive/legacy-ai-docs/MANUAL_TEST_RESULTS.md`.

Maestro `openLink` opens Android links with `ACTION_VIEW`; it cannot express this app's custom `ACTION_PROCESS_TEXT` intent extras. For native popup flows, launch the popup with `adb shell am start ...` first, then run the relevant Maestro assertion flow.

The long selected-text, M16 polish, and extra-long action-reachability smoke tests do not assert exact inner `ScrollView` offsets, native drawable colors, or dialog pixel dimensions because Maestro cannot reliably target those native implementation details without test IDs or screenshot-diff tooling. They instead validate the strongest practical layout signal: long or extra-long `ACTION_PROCESS_TEXT` payloads open the popup, template selection still works, generated prompt UI appears, and Copy prompt / Share remain reachable without triggering third-party handoff.

## Run

Install the Android development build on an emulator or physical device first:

npm run android

Run the default React Native management smoke wrapper after starting Metro:

npm run e2e:rn:smoke

Run native popup wrapper scenarios after installing a development build:

npm run e2e:native:happy

npm run e2e:native:empty

npm run e2e:native:long

npm run e2e:native:polish

npm run e2e:native:extra-long

The wrapper scripts detect `ANDROID_SERIAL` or require exactly one connected Android device/emulator. They write Maestro debug artifacts to `.ai/e2e/latest` by default. Override that path with `E2E_DEBUG_OUTPUT` when needed.

Run any scenario directly by passing the flow path after the single npm E2E script:

npm run e2e -- e2e/maestro/template-editor-create-edit.yaml

npm run e2e -- e2e/maestro/template-editor-duplicate-delete.yaml

npm run e2e -- e2e/maestro/template-reset-defaults.yaml

npm run e2e -- e2e/maestro/history-save-copy-delete-clear.yaml

npm run e2e -- e2e/maestro/management-ui-cleanup.yaml

npm run e2e -- e2e/maestro/native-popup-extra-long-actions.yaml

To pass Maestro CLI options, include them after `--` according to the Maestro CLI docs. For example:

npm run e2e -- --debug-output .maestro-debug e2e/maestro/template-editor-create-edit.yaml

## React Native template-editor flow setup

Start Metro first, then make the Android target able to reach it on `127.0.0.1:8081`:

npm run start

adb reverse tcp:8081 tcp:8081

Then run a React Native scenario flow:

npm run e2e:rn:smoke

Or run a specific flow directly:

npm run e2e -- e2e/maestro/template-editor-create-edit.yaml

The startup subflow uses this deterministic local dev-client URL:

exp+prompt-actions://expo-development-client/?url=http%3A%2F%2F127.0.0.1%3A8081%3FdisableOnboarding%3D1

Expo dev-client onboarding is disabled only by the E2E deep link and defensive Maestro dismissal subflow. The normal Android development build keeps Expo dev-client defaults.

If a physical device cannot use `adb reverse`, update `_shared/open-template-management.yaml` for that run, or use an emulator.

## Native process-text popup flow setup

Launch the popup with the native wrapper scripts, which run the Android process-text intent and then the matching Maestro assertion flow. For fallback native popup scenarios (`process-text-happy`, `process-text-empty`, and `process-text-long`), the wrapper clears app state first so shared SQLite data from React Native scenarios does not replace the fallback template list.

Happy path:

npm run e2e:native:happy

Equivalent direct commands:

adb shell pm clear com.promptactions.app

adb shell am force-stop com.promptactions.app

adb shell am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es android.intent.extra.PROCESS_TEXT 'Prompt Actions smoke test selected text.' --ez android.intent.extra.PROCESS_TEXT_READONLY true -n com.promptactions.app/.ProcessTextPopupActivity

npm run e2e -- e2e/maestro/process-text-happy.yaml

M16 native popup polish smoke path:

npm run e2e:native:polish

Equivalent direct commands:

adb shell pm clear com.promptactions.app

adb shell am force-stop com.promptactions.app

adb shell "am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es android.intent.extra.PROCESS_TEXT 'Prompt Actions M16 polish smoke selected text. This deliberately long selected text checks that tighter popup sizing still leaves the template picker, generated prompt preview, and bottom actions reachable after template selection. Line two preserves multiline selected text behavior.' --ez android.intent.extra.PROCESS_TEXT_READONLY true -n com.promptactions.app/.ProcessTextPopupActivity"

npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml

Extra-long selected text action reachability:

npm run e2e:native:extra-long

Equivalent direct commands:

adb shell pm clear com.promptactions.app

adb shell am force-stop com.promptactions.app

adb shell "am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es android.intent.extra.PROCESS_TEXT 'Prompt Actions extra-long action reachability smoke selected text. This deliberately extra-long selected text checks that generated prompt content can grow enough to require parent popup scrolling while user-mediated bottom actions remain reachable. Paragraph one: Android process text payloads can include long article excerpts, copied documentation, study notes, or message threads. Paragraph two: the native popup should keep selected text and generated prompt previews bounded, preserve multiline text, and avoid sending anything to third-party apps during validation. Paragraph three: this smoke does not tap Copy prompt, Share, or AI target rows; it only verifies those visible actions can be reached after template selection.' --ez android.intent.extra.PROCESS_TEXT_READONLY true -n com.promptactions.app/.ProcessTextPopupActivity"

npm run e2e -- e2e/maestro/native-popup-extra-long-actions.yaml

Empty selected text:

npm run e2e:native:empty

Equivalent direct commands:

adb shell pm clear com.promptactions.app

adb shell am force-stop com.promptactions.app

adb shell am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es android.intent.extra.PROCESS_TEXT '   ' --ez android.intent.extra.PROCESS_TEXT_READONLY true -n com.promptactions.app/.ProcessTextPopupActivity

npm run e2e -- e2e/maestro/process-text-empty.yaml

Template-editor popup sync:

npm run e2e -- e2e/maestro/template-editor-create-edit.yaml

adb shell am force-stop com.promptactions.app

adb shell am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es android.intent.extra.PROCESS_TEXT 'Prompt Actions template editor E2E selected text.' --ez android.intent.extra.PROCESS_TEXT_READONLY true -n com.promptactions.app/.ProcessTextPopupActivity

npm run e2e -- e2e/maestro/template-editor-popup-sync.yaml

For multiple connected devices, set `ANDROID_SERIAL` for adb and pass the selected Maestro device as documented by Maestro, or run against one connected device at a time.

If Maestro only sees System UI or lock-screen elements, unlock the device manually and run the command again.

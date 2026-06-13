# Manual Test Results

## Milestone 18 native popup validation — 2026-06-05

Purpose: record a current validation pass for the polished native popup flow before demo/readiness documentation work.

This record is documentation-only. No product code, native implementation, config plugin, dependency, or E2E flow files were changed.

### Validation environment

| Item | Result |
| --- | --- |
| Current connected device observed by `adb devices` | `emulator-5554` |
| Maestro target name | `Pixel_8_API_35` |
| Device model observed by `adb shell getprop ro.product.model` | `sdk_gphone16k_arm64` |
| Android version observed by `adb shell getprop ro.build.version.release` | `15` |
| API level observed by `adb shell getprop ro.build.version.sdk` | `35` |
| Installed app package observed by `adb shell pm path com.promptactions.app` | Installed at `/data/app/.../com.promptactions.app.../base.apk` |
| Build/runtime type | Existing Android development build. Expo Go was not used. |

### Commands run in this pass

| Command | Result | Notes |
| --- | --- | --- |
| `adb devices` | Passed | Reported `emulator-5554\tdevice`. |
| `adb shell getprop ro.product.model` | Passed | Reported `sdk_gphone16k_arm64`. |
| `adb shell getprop ro.build.version.release` | Passed | Reported `15`. |
| `adb shell getprop ro.build.version.sdk` | Passed | Reported `35`. |
| `adb shell pm path com.promptactions.app` | Passed | Confirmed the development build package is installed. |
| `adb shell pm clear com.promptactions.app` | Passed | Cleared app state so the fallback native popup template list was used for the direct-intent smoke. |
| `adb shell am force-stop com.promptactions.app` | Passed | Ensured the direct process-text launch was a cold native popup start. |
| `adb shell "am start -W -a android.intent.action.PROCESS_TEXT -t text/plain --es android.intent.extra.PROCESS_TEXT 'Prompt Actions M18 manual-results smoke selected text. This deliberately long selected text checks that the polished native popup keeps template rows, generated prompt preview, visible back behavior, Copy Prompt, and More apps reachable after template selection. Line two preserves multiline selected text behavior.' --ez android.intent.extra.PROCESS_TEXT_READONLY true -n com.promptactions.app/.ProcessTextPopupActivity"` | Passed | Android reported `LaunchState: COLD`, Activity `.ProcessTextPopupActivity`, and `Status: ok`. |
| `npm run e2e -- e2e/maestro/native-popup-m16-polish.yaml` | Passed | Maestro ran on `Pixel_8_API_35` and completed all assertions/actions in the native popup polish smoke flow. |

### Direct native popup runtime validation

| Check | Result | Notes |
| --- | --- | --- |
| Direct `ACTION_PROCESS_TEXT` launch opens native popup | Passed | Started `.ProcessTextPopupActivity` directly with a long multiline selected-text extra; Android reported a cold Activity launch. |
| Native popup header and template-picker state visible | Passed | Maestro asserted `Prompt Actions`, `Choose a prompt template`, and `Choose a template`. |
| Fallback template rows visible after cleared app state | Passed | Maestro asserted the fallback template rows/icons including `Summarize`, `Explain in simple terms`, `Translate`, `Σ`, and `?`. |
| `Manage templates` remains reachable in picker state | Passed | Maestro asserted `Manage templates` in the picker state. This pass did not tap it or validate React Native launcher behavior. |
| Template selection reaches generated-prompt/handoff state | Passed | Maestro selected `Translate`, `Summarize`, and `Explain in simple terms` in separate steps and asserted `Generated prompt` and `Choose a handoff target`. |
| Visible native back affordance returns to template picker | Passed | Maestro tapped `‹ Templates` and returned to `Choose a prompt template`. |
| Android Back returns from generated state to picker state | Passed | Maestro pressed Back from generated state and returned to `Choose a prompt template`. |
| Copy/share bottom actions remain reachable with long selected text | Passed | Maestro swiped the generated state and asserted `Copy prompt` and `Share` were visible. It did not tap either action, so clipboard/share payloads were not revalidated in this pass. |
| User-mediated handoff/no auto-submit | Passed by scope of this run | The smoke flow did not tap AI targets, `Copy prompt`, or `Share`; no third-party handoff or auto-submit behavior was triggered. |

### Source-app/manual selected-text validation

| Check | Result | Notes |
| --- | --- | --- |
| App icon launch opens React Native full app | Not run | This pass focused on direct native popup validation through `ACTION_PROCESS_TEXT`; launcher behavior remains covered by prior manual reports and manifest inspection in earlier sections. |
| Chrome or other source app exposes `Prompt Actions` | Not run | Existing Maestro setup does not automate source-app selected-text context menus reliably. No source-app manual pass was performed for this dated record. |
| Tapping `Prompt Actions` from a source app opens the polished native popup | Not run | Direct intent validation passed, but source-app context-menu exposure/opening was not manually rechecked in this pass. |
| Copy prompt full clipboard payload | Not run | The smoke only asserted the `Copy prompt` action remained reachable. |
| More apps/share full payload | Not run | The smoke only asserted the `Share` action remained reachable. |
| AI target handoff payload/placeholder matrix | Not run | The smoke did not trigger AI target handoff actions. |
| Source-app cold/already-running matrix | Not run | Direct cold `ACTION_PROCESS_TEXT` launch was validated; source-app cold/already-running behavior was not rechecked. |

### Milestone 18 validation known gaps

- This pass validates the polished native popup through direct `ACTION_PROCESS_TEXT` plus Maestro, not through a real source app's selected-text context menu.
- Normal launcher behavior was not rerun in this pass.
- Clipboard payload, Android share payload, and AI handoff behavior were not revalidated; the smoke only confirmed those user-mediated actions remain reachable where applicable.
- Shared SQLite template sync was not revalidated because app state was cleared intentionally to exercise the fallback native template list.
- Source-app exposure remains app-dependent and should still be checked manually on a physical device or emulator with Chrome/other supported apps before final demo claims.

## Post-MVP baseline validation — 2026-06-04

Purpose: record the current validation baseline before post-MVP native popup refactor and UI polish work begins.

This record is documentation-only. No product code, native implementation, config plugin, dependency, or E2E files were changed.

### Automated/inspection validation

| Check | Result | Notes |
| --- | --- | --- |
| Package scripts inspected | Passed | `package.json` defines `start`, `android`, `e2e`, `typecheck`, `lint`, and `test`. |
| Expo prebuild config/plugin load | Passed | `npx expo config --type prebuild` completed successfully and listed the local `./plugins/withPromptActionsAndroid` plugin with `withPromptActionsAndroid` plugin history version `1.0.0`. |
| TypeScript | Passed | `npm run typecheck` completed successfully. |
| Lint | Passed | `npm run lint` completed successfully. |
| Unit tests | Passed | `npm run test` completed successfully: Vitest reported 12 test files passed and 43 tests passed. |
| Android debug build | Passed | `cd android && ./gradlew :app:assembleDebug` completed successfully. Gradle reported existing Expo/Gradle notices, including missing `NODE_ENV` fallback text from Expo constants and deprecated Gradle features, but `BUILD SUCCESSFUL in 20s`. |
| Native process-text manifest routing | Passed by inspection | `android/app/src/main/AndroidManifest.xml` registers `.ProcessTextPopupActivity` as the exported `android.intent.action.PROCESS_TEXT` / `text/plain` target with `@string/process_text_action_name`; `.MainActivity` remains the `MAIN` / `LAUNCHER` Activity. |
| Native popup Activity baseline | Passed by inspection | `ProcessTextPopupActivity.kt` exists and reads process-text state from the incoming intent in `onCreate`, keeping the selected-text flow native-local before React Native management UI. |
| Privacy/scope review | Passed by inspection | This task did not add product behavior, network calls, backend, telemetry, model API execution, auto-submit behavior, or new Android permissions. |

### Manual/e2e runtime validation

| Check | Result | Notes |
| --- | --- | --- |
| Manual Android selected-text source-app pass | Not run | No emulator/device/source-app selected-text manual validation was performed for this baseline task. Prior dated manual records remain below. |
| Maestro e2e flows | Not run | This baseline task ran the commands requested by `docs/IMPLEMENTATION_PLAN.md`; no Maestro flow was required or run. |
| App icon runtime launch | Not run | Launcher routing was inspected in the manifest only. |

### Baseline known gaps

- Source-app contextual-menu exposure was not revalidated in this baseline task.
- Direct `ACTION_PROCESS_TEXT` runtime smoke was not rerun in this baseline task.
- The baseline confirms current build/test/config health before refactor; it does not replace the more detailed manual Android matrix recommended for future polish/demo readiness.

## Native popup validation record — 2026-06-04

Purpose: consolidate the current manual Android validation status for the native `ACTION_PROCESS_TEXT` popup after Tasks 010–020.

This record is documentation-only. No product code was changed.

### Validation environment

| Item | Result |
| --- | --- |
| Current connected device observed by `adb devices` | `emulator-5554` |
| AVD name | `Pixel_8_API_35` |
| Device model observed by `adb shell getprop ro.product.model` | `sdk_gphone16k_arm64` |
| Android version observed by `adb shell getprop ro.build.version.release` | `15` |
| API level observed by `adb shell getprop ro.build.version.sdk` | `35` |
| Installed AI packages observed in this task | ChatGPT: installed (`com.openai.chatgpt`); Claude: not listed; Gemini: not listed |
| Build check run in this task | `cd android && ./gradlew :app:assembleDebug` passed |
| Maestro smoke check | `npm run e2e:maestro -- emulator-5554` passed on `Pixel_8_API_35` after launching `ProcessTextPopupActivity` with direct `ACTION_PROCESS_TEXT` test intents. |
| Fresh install/run | `npm run android -- --device Pixel_8_API_35` was run by the user. Expo built successfully, installed `android/app/build/outputs/apk/debug/app-debug.apk`, started Metro, and opened `exp+prompt-actions://expo-development-client/?url=http%3A%2F%2F192.168.1.15%3A8081` on `Pixel_8_API_35`. |
| Build/install result from user run | `BUILD SUCCESSFUL in 13s`; 304 actionable tasks: 10 executed, 294 up-to-date. |
| Metro status from user run | Metro Bundler started; Android bundle completed in 992 ms for `node_modules/expo/AppEntry.js` with 689 modules. |
| Expo Go | Not used. The run used the Expo development build. Expo Go is not valid for native process-text popup validation. |

### Current implementation under validation

- `ACTION_PROCESS_TEXT` / `text/plain` routes to native `ProcessTextPopupActivity`.
- App icon launch should continue to open React Native `MainActivity`.
- Native popup reads `Intent.EXTRA_PROCESS_TEXT` locally.
- Native popup handles missing/blank selected text with an empty state.
- Native popup bounds selected-text and generated-prompt previews.
- Native popup currently has three hardcoded Kotlin templates:
  - `Summarize`
  - `Explain in simple terms`
  - `Translate`
- Kotlin rendering replaces `{{selection}}` in the selected template body.
- `Copy prompt` uses Android clipboard APIs with the full generated prompt.
- `More apps` uses Android's user-mediated share flow with the full generated prompt.
- AI target detection is local and best-effort.
- ChatGPT handoff uses documented Android intent/package-launch fallback behavior and remains user-mediated.
- Claude and Gemini remain installed-only UI placeholders when detected.

### Physical device source-app menu check — 2026-06-04

User-reported results from a physical Pixel 10. Android version/API level and build identifier were not recorded for this pass.

| Source app | Result | Notes |
| --- | --- | --- |
| Chrome | Passed | `Prompt Actions` appeared and the full flow worked as expected after tapping it. |
| Firefox | Passed | `Prompt Actions` appeared and the full flow worked as expected after tapping it. |
| Samsung Internet | Passed | `Prompt Actions` appeared and worked. |
| Brave | Passed | `Prompt Actions` appeared and worked. |
| Edge | Passed | `Prompt Actions` appeared and worked. |
| Plain text editor | Passed | `Prompt Actions` appeared and worked. Exact app name was not recorded. |
| Wikipedia | Not supported by source app / not shown | `Prompt Actions` did not appear in the selected-text context menu. |
| Gmail | Not supported by source app / not shown | `Prompt Actions` did not appear in the selected-text context menu. |
| Google Keep | Not supported by source app / not shown | `Prompt Actions` did not appear in the selected-text context menu. |
| Messages | Not testable with standard selected-text flow | Could not select a part of message text to trigger the normal Android selected-text context menu; Messages showed its own built-in action UI instead. |
| Google Docs | Not testable with standard selected-text flow | Selecting text in a document did not render the normal Android selected-text context menu. |
| PDF readers | Not testable with standard selected-text flow | PDF readers usually showed their own PDF context menu rather than the standard Android process-text menu. Exact reader apps were not recorded. |
| Reddit | Not supported by source app in normal reading flow | Text selection was not naturally supported in the app. User could click Reply to select text, but normal post text selection was limited to full post text and did not expose the desired flow. |

Interpretation: `ACTION_PROCESS_TEXT` source-app exposure is app-dependent. When `Prompt Actions` appears, the current native popup flow was reported as working as expected. Chrome, Firefox, Samsung Internet, Brave, Edge, and a plain text editor are currently good smoke-test source apps. Wikipedia, Gmail, Google Keep, Messages, Google Docs, PDF readers, and Reddit should not be treated as guaranteed entry points for the MVP.

### Physical device flow check — 2026-06-04

User-reported results from a physical Pixel 10. Android version/API level and build identifier were not recorded for this pass.

| Check | Result | Notes |
| --- | --- | --- |
| App icon opens React Native app | Passed | App icon opens the React Native full app, not the native popup. Note: the React Native screen is full-screen and does not account for status bar height. |
| Cold start selected-text flow | Passed | Fully closed app → selected text in a supported source app → tapped `Prompt Actions`; native popup flow worked. |
| Already-running selected-text flow | Passed | App already running/backgrounded → selected different text in a supported source app → tapped `Prompt Actions`; native popup flow worked. |
| Multiline selected text | Passed | Multiline selected text worked through the popup flow. |
| Very long selected text | Passed with UI follow-up | Popup preview truncates long selected text, but ChatGPT handoff used the full selected text rather than the truncated preview. Follow-up: consider making the selected-text box scrollable in the popup. |
| Back dismiss | Passed | Back dismissed the native popup. |
| Outside-tap dismiss | Passed | Tapping outside dismissed the native popup. |

### Task 022 scrollable preview manual pass — 2026-06-04

User-reported result: manual pass succeeded after making the native popup selected-text preview scrollable and adding nested-scroll handling. Device and source app were not separately recorded for this Task 022 pass.

| Check | Result | Notes |
| --- | --- | --- |
| Selected-text preview scrolls initially | Passed | Long selected text was scrollable in the bounded selected-text preview. |
| Selected-text preview remains scrollable after generated prompt appears | Passed | User reported the manual pass succeeded after nested scrolling/touch handling was added. |
| Generated prompt preview scrolls | Passed | Generated prompt preview was changed to a bounded scrollable box and included in the successful manual pass. |
| Full selected text used for generated prompt | Passed | Code continues to render templates from the original selected text rather than the visible preview. |
| Full generated prompt used for handoff actions | Passed | Copy, More apps/share, and ChatGPT handoff logic still use the full generated prompt. |
| Very long text does not make popup unusable | Passed | Included in the user-reported successful manual pass. |

### Task 027 shared-template sync validation — 2026-06-04

Purpose: validate and document the native popup/shared SQLite template sync added in Task 026.

This was primarily a validation/documentation task. Product code was not changed.

#### Automated/inspection validation

| Check | Result | Notes |
| --- | --- | --- |
| Package scripts inspected | Passed | `package.json` contains `typecheck`, `lint`, `test`, `android`, and `e2e:maestro`. |
| Manifest routing inspected | Passed | `AndroidManifest.xml` still routes `ACTION_PROCESS_TEXT` / `text/plain` to `.ProcessTextPopupActivity`; `.MainActivity` remains launcher. |
| Native popup code inspected | Passed | `ProcessTextPopupActivity` calls `SharedTemplateStorage(this).getPopupEnabledTemplates().ifEmpty { hardcodedPopupTemplates }`. |
| Native storage code inspected | Passed | `SharedTemplateStorage` reads `<app files dir>/SQLite/prompt-actions.db`, checks `prompt_templates`, filters `is_enabled_in_popup = 1`, orders by `sort_order ASC, title COLLATE NOCASE ASC`, skips blank title/body rows, and returns empty on missing DB/table/read errors. |
| React Native storage contract inspected | Passed | `src/features/storage` still defines database `prompt-actions.db`, table `prompt_templates`, integer booleans, and popup-enabled reads ordered by `sort_order ASC, title COLLATE NOCASE ASC`. |
| `npm run typecheck` | Passed | Completed successfully. |
| `npm run lint` | Passed | Completed successfully. |
| `npm run test` | Passed | Vitest: 4 files passed, 14 tests passed. |
| `cd android && ./gradlew :app:assembleDebug` | Passed | Build successful. Gradle emitted existing deprecation warnings and `NODE_ENV` notice from Expo constants. |
| `npm run e2e:maestro -- emulator-5554` | Passed | Direct `ACTION_PROCESS_TEXT` smoke passed on `Pixel_8_API_35`, validating popup launch, selected/empty/long text states, template selection, generated prompt UI, Copy prompt, and More apps reachability. |

#### Runtime/manual validation record

| Item | Result |
| --- | --- |
| Direct-smoke emulator | `emulator-5554` / `Pixel_8_API_35` |
| Device model observed by `adb shell getprop ro.product.model` | `sdk_gphone16k_arm64` |
| Android version observed by `adb shell getprop ro.build.version.release` | `15` |
| API level observed by `adb shell getprop ro.build.version.sdk` | `35` |
| App install observed by `adb shell pm path com.promptactions.app` | Installed at `/data/app/.../com.promptactions.app.../base.apk` |
| Build/runtime type | Android development build; Expo Go not used. |
| Source-app method used by automated smoke | Direct `ACTION_PROCESS_TEXT` intent to `ProcessTextPopupActivity`, not a source-app context menu. |
| User-reported shared-template manual check | Passed: user verified that prompt templates from the app/shared SQLite storage are rendered in the native popup. Device/source-app/build details were not separately recorded for that user report. |
| Shared-template prompt generation | Not separately recorded in manual testing. Code path uses the same `renderTemplate(template.body, selectedText)` for stored and fallback templates; Maestro validated generated prompt UI through direct-intent flow, but not with a clearly distinguished shared-storage template row. |
| Copy/share from shared templates | Not separately recorded. Maestro validated Copy prompt and More apps reachability after prompt generation, but not clipboard/share payload from a clearly distinguished shared-storage template row. |
| Disabled popup templates hidden | Not tested. Current app does not yet expose product UI for disabling popup templates, and no safe debug setup was used in this task. Native query filtering was inspected in code. |
| Fallback hardcoded templates when shared storage unavailable | Partially validated. Maestro direct-intent smoke on `emulator-5554` displayed hardcoded-only label `Explain in simple terms`, indicating fallback templates were available in that run. A controlled database-missing/cleared-data setup was not separately performed. |
| App icon opens React Native app | Not rerun in Task 027. Previously passed on physical Pixel 10. Manifest inspection still shows `.MainActivity` as launcher. |
| No auto-submit / no automatic network or model submission | Passed by scope/inspection. No product code changed; popup handoff remains user-mediated. Network traffic was not inspected. |

#### Task 027 known gaps

- The user-reported shared-template render pass lacks recorded device, Android/API, source-app, and build/install details.
- Prompt generation, Copy prompt payload, and More apps/share payload were not manually rechecked with a clearly distinguished shared-storage template row.
- Disabled-template hiding was not runtime-tested because there is no current product UI for disabling templates.
- Fallback was partially validated by direct-intent smoke showing hardcoded-only template labels, but a controlled cleared-data/database-missing scenario was not separately run.
- Maestro direct-intent validation does not prove source-app context-menu exposure.

#### Current Task 027 ship-pass rerun — 2026-06-04

| Check | Result | Notes |
| --- | --- | --- |
| Package scripts re-inspected | Passed | `package.json` has `typecheck`, `lint`, `test`, `android`, and one generic `e2e` script. There is no separate `e2e:maestro` script; Maestro flows are run with `npm run e2e -- <flow>`. |
| Device/emulator for rerun | Passed | `emulator-5554` / `Pixel_8_API_35`; model `sdk_gphone16k_arm64`; Android `15`; API `35`; installed development build package path observed with `adb shell pm path com.promptactions.app`. |
| Automated checks rerun | Passed | `npm run typecheck`, `npm run lint`, `npm run test`, and `cd android && ./gradlew :app:assembleDebug` passed. Vitest reported 8 files and 28 tests passed. Gradle emitted existing Expo/manifest/deprecation notices but built successfully. |
| Fallback direct-intent smoke rerun | Passed | After `adb shell pm clear com.promptactions.app`, direct `ACTION_PROCESS_TEXT` launch plus `npm run e2e -- e2e/maestro/process-text-happy.yaml` passed on `Pixel_8_API_35`, showing hardcoded fallback templates and generated-prompt/copy/share reachability. An initial direct-intent command without quoting the selected-text extra failed because the host shell split the selected text; the quoted command passed. |
| Shared-template native popup smoke rerun | Passed with test harness note | After the React Native Maestro create/edit setup, the native popup showed a stored shared SQLite template (`E2E Template`) and allowed template selection, generated prompt UI, Copy prompt, and More apps reachability using a temporary focused Maestro flow at `/tmp/prompt-actions-task027-shared-popup.yaml`. This validates direct native popup reading from shared SQLite on the emulator. |
| Existing `template-editor-popup-sync.yaml` flow | Failed / harness drift | `npm run e2e -- e2e/maestro/template-editor-popup-sync.yaml` expected `E2E Template Edited`, but the emulator database row after setup contained `E2E Template`, so the assertion failed. A separate focused smoke confirmed native shared-template visibility with the actual stored row. This points to React Native editor E2E/setup drift, not a native popup read failure. |
| Shared-template prompt generation | Partially passed | The shared-template smoke selected the stored template and reached generated prompt UI. The exact generated prompt text and clipboard/share payload were not asserted by Maestro. |
| Disabled popup templates hidden | Not runtime-tested | Current product UI does not yet expose a simple disable path in this validation flow, and no direct database mutation was used for this task. Native and React Native query filters for `is_enabled_in_popup = 1` were inspected. |
| App icon opens React Native app | Not rerun manually | Manifest inspection still shows `.MainActivity` as the launcher and `.ProcessTextPopupActivity` only as the process-text target. |
| Source-app context menu | Not rerun manually | Rerun used direct `ACTION_PROCESS_TEXT` intents, so source-app exposure remains covered only by prior manual reports. |

#### Updated Task 027 known gaps from ship-pass rerun

- The user-reported shared-template render pass still lacks recorded device, Android/API, source-app, and build/install details.
- Prompt generation UI was rechecked with a clearly distinguished shared-storage template row, but exact generated text, clipboard payload, and share payload were not asserted for that row.
- Disabled-template hiding was not runtime-tested because there is no current product UI for disabling templates in this validation flow.
- Fallback templates were validated on a controlled cleared-app-data emulator run with direct `ACTION_PROCESS_TEXT`.
- The existing `template-editor-popup-sync.yaml` flow has setup/assertion drift and should be cleaned up in the E2E maintenance task.
- Maestro direct-intent validation does not prove source-app context-menu exposure.

### Task 028 React Native shared-template management validation — 2026-06-04

Purpose: record manual verification for connecting the React Native template picker/management surface to shared SQLite storage.

#### Automated/inspection validation

| Check | Result | Notes |
| --- | --- | --- |
| Package scripts inspected | Passed | `package.json` contains `typecheck`, `lint`, `test`, `android`, and `e2e:maestro`. |
| Manifest routing inspected | Passed | `AndroidManifest.xml` still routes `ACTION_PROCESS_TEXT` / `text/plain` to `.ProcessTextPopupActivity`; `.MainActivity` remains launcher. No Android implementation files were changed for Task 028. |
| `npm run typecheck` | Passed | Completed successfully. |
| `npm run lint` | Passed | Completed successfully. |
| `npm run test` | Passed | Vitest: 5 files passed, 16 tests passed. |
| `git diff --check` | Passed | No whitespace errors reported. |

#### Runtime/manual validation record

| Check | Result | Notes |
| --- | --- | --- |
| React Native shared-template picker reads/writes SQLite | Passed by user report | User manually verified the current implementation after Task 028 changes. Device/emulator, Android/API version, source app, and build/install details were not separately recorded for this pass. |
| Favorite toggle persistence | Passed by user report | User reported manual verification after the concurrency fix. Exact reload/reopen steps were not recorded. |
| Popup enabled toggle persistence | Passed by user report | User reported manual verification after the concurrency fix. Exact native popup sync steps were not recorded. |
| Rapid favorite/popup toggling DB stability | Passed by user report | A previously observed error, `Call to function 'NativeDatabase.execAsync' has been rejected. Cause by: - java.lang.NullPointerException`, no longer reproduced after serializing template storage operations and disabling concurrent UI toggles while a save is pending. |
| Native popup sync after disabling templates | Not separately recorded | User confirmed the general Task 028 behavior, but a detailed source-app/direct-intent native popup sync matrix was not recorded. |
| App icon launch and selected-text entry | Not rerun in this Task 028 pass | Manifest inspection still preserves `.MainActivity` launcher and `.ProcessTextPopupActivity` process-text routing. |

#### Task 028 known gaps

- The user-reported manual pass lacks recorded device/emulator, Android/API version, build/install command, and exact reproduction steps.
- Native popup sync after changing `isEnabledInPopup` from React Native was not recorded with a detailed source-app or direct-intent matrix.
- Full template CRUD remains out of scope; React Native management is currently limited to the existing picker plus favorite and popup-enabled toggles.

### Task 029 React Native template management list validation — 2026-06-04

Purpose: record validation for adding a dedicated React Native stored-template management list.

#### Automated/inspection validation

| Check | Result | Notes |
| --- | --- | --- |
| Package scripts inspected | Passed | `package.json` contains `typecheck`, `lint`, `test`, `android`, and `e2e:maestro`. |
| Changed files inspected | Passed | Task 029 changed React Native/template/docs files only; no native Android implementation files were changed. |
| `npm run typecheck` | Passed | Completed successfully. |
| `npm run lint` | Passed | Completed successfully. |
| `npm run test` | Passed | Vitest: 6 files passed, 18 tests passed. |

#### Runtime/manual validation record

| Check | Result | Notes |
| --- | --- | --- |
| React Native management list runtime UI | Not run | No emulator/device validation was performed for Task 029. |
| Favorite/popup toggle persistence from management list | Not run | Code reuses existing persisted Task 028 handlers; reload/reopen persistence was not manually rechecked. |
| Native popup sync after toggling popup visibility | Not run | No selected-text/native popup pass was performed for Task 029. |

#### Task 029 known gaps

- Device/emulator runtime behavior for the new management list is not recorded.
- Native popup sync after changing popup-enabled state from the management list is not recorded.
- Full template create/edit/duplicate/delete/reorder flows remain out of scope and are not implemented.

### Consolidated current status

| Check | Status | Evidence / notes |
| --- | --- | --- |
| Android debug build | Passed | `cd android && ./gradlew :app:assembleDebug` passed in this task and previously after Tasks 016–020. |
| Maestro direct process-text smoke tests | Passed | `npm run e2e:maestro -- emulator-5554` passed on `Pixel_8_API_35`. These tests validate direct `ACTION_PROCESS_TEXT` popup behavior, not source-app context-menu exposure. |
| Native validation target available | Passed | `adb devices` showed `emulator-5554` connected; model/API recorded above. |
| Fresh install/run | Passed | User ran `npm run android -- --device Pixel_8_API_35`; Expo built successfully, installed the debug APK, started Metro, and opened the development build on the Pixel 8 API 35 emulator. |
| App icon launches React Native full app | Passed | Physical Pixel 10 test reported app icon opens the React Native full app, not the native popup. Note: the React Native screen is full-screen and does not account for status bar height. |
| `Prompt Actions` appears in selected-text menu | Previously passed | Original MainActivity spike passed on Android emulator `13.5_Freeform_API_33`. Native popup tasks 014/016/017 screenshots showed entry from Chrome selected text, but full current Task 020 matrix was not recorded. |
| Tapping `Prompt Actions` opens native popup | Passed on supported source apps | User reported the full flow works as expected when `Prompt Actions` appears. Tasks 014, 016, 017, and 018 also reported native dialog-style popup opened from selected text. |
| Source apps tested | Partially passed | Chrome, Firefox, Samsung Internet, Brave, Edge, and a plain text editor passed on a physical Pixel 10. Wikipedia, Gmail, and Google Keep did not show `Prompt Actions`. Messages, Google Docs, and PDF readers did not expose the standard selected-text context menu in the tested flow. Reddit did not support natural partial text selection in the normal reading flow. Chrome on `en.wikipedia.org` is also recorded for Tasks 013, 014, 016, and 017. Telegram remains unrecorded. |
| Cold start from selected text | Passed | Physical Pixel 10 test reported fully closed app → selected text in a supported source app → `Prompt Actions` opened the native popup flow successfully. |
| Already-running selected-text behavior | Passed | Physical Pixel 10 test reported already-running/backgrounded app → selected different text in a supported source app → `Prompt Actions` opened the native popup flow successfully. |
| Normal selected text preview | Previously passed | Task 013 reported `Selected text received` with concise bounded preview on a Pixel 8 emulator; later screenshots also showed selected text received. |
| Missing/empty selected text | Previously passed | Task 013 reported empty/missing text showed `No selected text was received.` without crashing. |
| Whitespace-only selected text | Passed | User reported whitespace-only selected text shows the no-selected-text state in the Prompt Actions popup, which matches expected blank/whitespace handling. |
| Long selected text preview | Passed | Task 022 manual pass reported the selected-text preview scrolls in a bounded box, including after generated prompt content appears. Earlier Task 013/021 passes reported long selected text stayed bounded/truncated and full ChatGPT handoff content was preserved. |
| Back dismiss | Passed | Physical Pixel 10 test reported Back dismissal passed. Task 012 also reported Back dismissal manually verified. |
| Outside-tap dismiss | Passed | Physical Pixel 10 test reported outside-tap dismissal passed. Task 012 also reported outside-tap dismissal manually verified. |
| `Summarize` template | Previously passed for selection feedback; current generation not fully recorded | Task 014 reported tapping `Summarize` showed selection feedback. Generated prompt correctness after Kotlin rendering was reported generally in Task 015, but exact template/source text matrix was not recorded. |
| `Explain in simple terms` template | Previously passed | Task 018 screenshot/report showed generated prompt preview after selecting `Explain in simple terms`. |
| `Translate` template | Previously passed | Tasks 016 and 017 screenshots/reports showed generated prompt preview after selecting `Translate`. |
| `{{selection}}` replacement correctness | Previously passed | Task 015 reported native Kotlin `{{selection}}` rendering verified. Exact selected text, multiline behavior, and very long selected-text behavior were not separately recorded. |
| Multiline preservation | Passed | Physical Pixel 10 test reported multiline selected text worked through the popup flow. Task 022 selected-text preview uses the full original text in a scrollable `TextView`, preserving line breaks visually. Exact copy/share/ChatGPT line-break matrix was not separately recorded. |
| Copy prompt | Previously passed, incomplete completeness check | Task 016 reported Android clipboard preview appeared after tapping `Copy prompt`. Pasted full clipboard content was not separately recorded. |
| More apps/share | Previously passed | Task 017 reported Android share sheet opened with the full generated prompt as plain text and ChatGPT appeared as a share target. |
| ChatGPT installed behavior | Previously passed | Task 019 reported ChatGPT installed path verified and generated/selected prompt content was available in ChatGPT for manual submission. Current connected emulator has ChatGPT installed. |
| ChatGPT unavailable behavior | Previously passed | Task 019 reported ChatGPT uninstalled path verified with local not-installed feedback. Task 020 changed unavailable target UX to hide/unavailable while preserving Copy/More apps; full matrix not separately recorded. |
| Installed AI target visibility | Previously passed, incomplete matrix | Task 020 reported installed AI target detection behavior manually verified. Current connected emulator lists ChatGPT installed only; Claude/Gemini are not listed. Exact UI matrix was not recorded. |
| Claude target behavior | Not run / partially defined | Claude is not listed on the current emulator. If detected, current design keeps it as guarded `Coming soon` placeholder. No manual result recorded. |
| Gemini target behavior | Not run / partially defined | Gemini is not listed on the current emulator. If detected, current design keeps it as guarded `Coming soon` placeholder. No manual result recorded. |
| No target-specific AI apps state | Not run | Not recorded with a device that has no ChatGPT/Claude/Gemini installed. |
| No auto-submit | Previously passed by observation | Task 017 screenshots and Task 019 notes indicate handoff remained user-mediated; no auto-submit observed. |
| No accessibility automation | Previously passed by scope/observation | No tasks added accessibility automation; manual notes report user-mediated flows. |
| No backend/API/telemetry/network submission by app | Previously passed by scope/observation | Existing implementation is local-first; no backend/API/telemetry was added. Selected text is handed off only after explicit Copy, More apps/share, or AI target action. |

### Privacy/user-control result

- Selected text remains local in the app until the user explicitly chooses `Copy prompt`, `More apps`, or an AI handoff target.
- Existing manual notes report user-mediated share/ChatGPT flows and no auto-submit.
- No backend, telemetry, OpenAI API call, model execution, or automatic network submission was added during Tasks 010–020 or this documentation task.
- This task did not inspect network traffic; it records implementation scope and observed/manual validation notes only.

### Known gaps to test next

- Fresh install/run of the current build was performed with `npm run android -- --device Pixel_8_API_35`, but selected-text popup UI checks are still not recorded for that run.
- Current native popup path still needs a complete manual pass on the `Pixel_8_API_35` emulator, with screenshots or explicit notes for:
  - exact Android version/API and build identifier for the physical Pixel 10 pass
  - exact plain text editor app name
  - pasted clipboard content after `Copy prompt`
  - exact copy/share/ChatGPT line-break preservation matrix for multiline selected text
  - exact installed-target visibility matrix for ChatGPT, Claude, and Gemini
  - no-target-specific-AI-apps state
- Existing prior results are useful but incomplete because several were reported from screenshots or task summaries without full device/API/source-app details.

### Recommended next manual run template

Use this checklist for the next complete validation pass and update this document with dated results.

| Check | Result | Notes |
| --- | --- | --- |
| Device/emulator model | Not run |  |
| Android/API version | Not run |  |
| Build/install command | Not run |  |
| App icon opens React Native app | Not run |  |
| Chrome shows `Prompt Actions` | Not run |  |
| Chrome opens native popup | Not run |  |
| Additional source app tested | Not run |  |
| Cold start selected-text flow | Not run |  |
| Already-running selected-text flow | Not run |  |
| Normal selected text preview bounded | Not run |  |
| Empty/missing selected text safe | Not run |  |
| Whitespace-only selected text safe | Not run |  |
| Long selected text bounded | Not run |  |
| `Summarize` generation correct | Not run |  |
| `Explain in simple terms` generation correct | Not run |  |
| `Translate` generation correct | Not run |  |
| Multiline preservation | Not run |  |
| Copy prompt full paste verified | Not run |  |
| More apps/share full prompt verified | Not run |  |
| ChatGPT installed handoff verified | Not run |  |
| ChatGPT unavailable fallback verified | Not run |  |
| Claude target visibility/placeholder verified | Not run |  |
| Gemini target visibility/placeholder verified | Not run |  |
| No-target-specific-AI-apps state verified | Not run |  |
| Back dismiss verified | Not run |  |
| Outside-tap dismiss verified | Not run |  |
| No auto-submit observed | Not run |  |
| No automatic backend/API/telemetry submission observed | Not run |  |

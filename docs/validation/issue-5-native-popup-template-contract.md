# Issue 5 validation: native popup template contract

Parent PRD: #1, "Deepen native popup template SQLite contract."

## Automated checks run

| Check | Command | Result | Notes |
| --- | --- | --- | --- |
| TypeScript contract validation | `npm run typecheck && npm run test` | Passed | Vitest: 12 files, 45 tests. Covers `NATIVE_POPUP_TEMPLATE_CONTRACT` and native popup projection row mapping. |
| Kotlin local storage/popup tests | `cd android && ./gradlew :app:testDebugUnitTest --tests 'com.promptactions.app.SharedTemplateStorageTest' --tests 'com.promptactions.app.ProcessTextPopupActivityTest'` | Blocked | This environment has no `JAVA_HOME` and no `java` on `PATH`, so Gradle could not start. |
| Native popup smoke coverage | `npm run e2e:native:happy` | Blocked | This environment has no `adb` command/device. Maestro is also unavailable, so no device/emulator smoke flow was run. |

## Contract behavior covered by automated tests

- TypeScript tests validate the native popup template contract name, database/table names, required columns, popup-enabled filter, deterministic order clause, and projection row shape.
- `SharedTemplateStorageTest` covers readable non-empty storage, readable empty/all-disabled storage, missing database bootstrap fallback, missing table bootstrap fallback, missing required columns unavailable storage, skipped malformed rows when a valid row remains, and unavailable storage when every selected popup row is malformed.
- `ProcessTextPopupActivityTest` covers popup behavior for bootstrap fallback, unavailable storage, unavailable all-malformed popup rows, readable saved-template rows, and readable empty/all-disabled storage.

## End-to-end contract conclusions from code + runnable checks

- Bundled fallback templates are selected only for `BootstrapFallback` and `Unavailable` load results in `ProcessTextPopupActivity.resolvePopupTemplatePickerContent`.
- The inline saved-template notice is selected only for `Unavailable` load results.
- Readable empty/all-disabled storage selects the empty-template state, shows the manage-templates action, and does not show bundled fallback templates.
- Real source-app Android text selection was not manually tested in this validation pass.

## Remaining validation gaps

- Re-run the Kotlin local tests in an environment with Java/JDK available.
- Re-run native popup Maestro smoke coverage on an installed Android development build with `adb` and Maestro available.
- If release requires source-app confidence, manually validate Android text selection from real source apps and record it separately; automated checks here do not prove that path.

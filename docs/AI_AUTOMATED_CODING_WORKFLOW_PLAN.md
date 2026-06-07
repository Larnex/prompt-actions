# AI Automated Coding Workflow Plan

Goal: make this repo reliably agent-driven from task creation through implementation, validation, mobile UI/E2E verification, and release readiness while preserving the app's Android-first, local-first, privacy-preserving MVP scope.

This plan focuses on workflow automation only. It does not add backend infrastructure, telemetry, cloud sync, model API execution, direct AI-app automation, iOS support, or auto-submit behavior.

## Current baseline

Already present:

- Project rules in `AGENTS.md` and `.pi/APPEND_SYSTEM.md`.
- Task-card workflow in `tasks/`.
- Pi prompts under `.pi/prompts/` for planning, implementation, validation, review, and shipping.
- Project skills under `.pi/skills/` for Android process-text, React Native architecture, and validation.
- Expo MCP configuration in `.mcp.json`.
- Local validation scripts in `package.json`:
  - `npm run typecheck`
  - `npm run lint`
  - `npm run test`
  - `npm run e2e`
- Maestro flows under `e2e/maestro/`.
- Android UI snapshot helper at `scripts/ai-ui-snapshot.sh`.
- Strong product, technical, ADR, release-readiness, debugging, and manual-test documentation.

Main missing pieces:

- CI/CD automation.
- Canonical one-command validation.
- Scripted native-popup E2E orchestration.
- AI-readable validation reports.
- Pi-native project workflow extension.
- Automated native-regeneration validation.
- EAS build/workflow readiness.
- Visual QA artifact discipline.

## Phase 1 — Canonical local validation

Add one-command validation scripts so agents do not need to remember scattered commands.

Target files:

- `package.json`
- `docs/DEBUGGING.md`
- `README.md`

Proposed package scripts:

- `validate`: run TypeScript, lint, and unit tests.
- `validate:config`: run Expo config/plugin check.
- `validate:android`: run Android Gradle debug build.
- `validate:all`: run all non-device checks.
- `ui:snapshot`: run `scripts/ai-ui-snapshot.sh .ai/ui/latest`.

Acceptance criteria:

- `npm run validate` runs `typecheck`, `lint`, and `test`.
- `npm run validate:config` runs a non-destructive Expo config check.
- `npm run validate:android` runs `cd android && ./gradlew :app:assembleDebug`.
- `npm run validate:all` runs all non-device validation.
- README and debugging docs point agents to the canonical commands.

## Phase 2 — Maestro orchestration scripts

Wrap the current manual adb plus Maestro flows in deterministic scripts.

Target files:

- `scripts/e2e-native-popup.sh`
- `scripts/e2e-rn-smoke.sh`
- `package.json`
- `e2e/maestro/README.md`
- `docs/DEBUGGING.md`

Proposed package scripts:

- `e2e:native:happy`
- `e2e:native:empty`
- `e2e:native:long`
- `e2e:native:polish`
- `e2e:native:extra-long`
- `e2e:rn:smoke`

Script behavior:

- Detect `ANDROID_SERIAL` or choose a single connected device.
- Fail clearly if no Android device/emulator is available.
- Warn clearly if multiple devices are connected and `ANDROID_SERIAL` is missing.
- Force-stop or clear app state only when the flow requires it.
- Launch `ProcessTextPopupActivity` with `ACTION_PROCESS_TEXT` for native popup flows.
- Run the matching Maestro flow.
- Write Maestro debug artifacts to a predictable path such as `.ai/e2e/latest`.

Acceptance criteria:

- A native popup smoke test can run with one npm command.
- A React Native management smoke test can run with one npm command after Metro/dev build setup.
- Failure output tells the agent where artifacts are stored.
- The docs preserve the distinction between direct adb process-text smoke and real source-app manual validation.

## Phase 3 — AI-readable validation reports

Create a single validation report that agents can inspect and summarize.

Target files:

- `scripts/validate-report.sh`
- `.gitignore`
- `docs/DEBUGGING.md`

Generated outputs:

- `.ai/reports/latest-validation.md`
- `.ai/reports/latest-validation.json`

Report contents:

- timestamp
- git branch and status
- changed files
- commands run
- pass/fail/skip status per command
- E2E artifact path, when applicable
- UI snapshot path, when applicable
- manual Android testing status
- known gaps

Acceptance criteria:

- The report can be generated locally without changing product code.
- The Markdown report is human-readable.
- The JSON report is stable enough for Pi tools/extensions to parse later.
- Reports are ignored by git unless explicitly copied into docs.

## Phase 4 — CI baseline

Add non-device CI first. Do not start with emulator CI.

Target files:

- `.github/workflows/ci.yml`

Workflow jobs:

- Install npm dependencies with `npm ci`.
- Run `npm run validate`.
- Run `npm run validate:config`.
- Run `npm run validate:android`.
- Run `git diff --check`.

Acceptance criteria:

- Pull requests fail on TypeScript, lint, unit test, Expo config, Gradle build, or whitespace errors.
- The workflow uses npm and the root `package-lock.json`.
- The workflow does not require secrets.
- The workflow does not add telemetry, backend, or cloud services.

## Phase 5 — CI artifact discipline

Make failed runs useful to AI agents.

Target files:

- `.github/workflows/ci.yml`
- `scripts/validate-report.sh`

Artifacts to upload on failure:

- validation report
- TypeScript/lint/test logs, if captured
- Gradle logs, if captured
- Maestro debug output, when E2E CI is later enabled
- UI snapshots, when snapshot CI is later enabled

Acceptance criteria:

- A failed CI run preserves enough context for an agent to diagnose without blind reruns.
- Artifact paths are predictable.
- Sensitive local selected text is not uploaded unless it is deterministic test fixture text.

## Phase 6 — Optional Android emulator E2E CI

Add emulator CI only after local E2E wrappers are stable.

Target files:

- `.github/workflows/android-e2e.yml` or an optional job in `ci.yml`

Recommended first smoke set:

- One React Native management flow.
- One direct native popup flow.

Workflow outline:

1. Install dependencies.
2. Build/install Android debug development build.
3. Start Metro if the RN flow requires it.
4. Run `adb reverse tcp:8081 tcp:8081`.
5. Run one RN Maestro smoke flow.
6. Launch native popup with direct `ACTION_PROCESS_TEXT` adb command.
7. Run one native popup Maestro smoke flow.
8. Upload Maestro artifacts and logs.

Acceptance criteria:

- At least one RN flow and one native popup flow can run in CI.
- Failures upload screenshots, hierarchy XML, and relevant logs.
- The job is allowed to be slower or manually triggered at first.

## Phase 7 — Pi project extension

Turn prompt-driven workflow into Pi-native commands/tools.

Target files:

- `.pi/extensions/mobile-workflow.ts` or a local Pi package
- `.pi/settings.json`
- docs for the extension

Proposed commands/tools:

- `/mobile-validate`
- `/mobile-e2e-native`
- `/mobile-ui-snapshot`
- `/mobile-release-readiness`
- `/mobile-task-status`

Behavior:

- Run canonical scripts.
- Capture artifacts.
- Summarize validation results.
- Refuse to claim manual Android testing unless the user explicitly reports it or the command actually runs on a device/emulator.
- Keep selected text and generated prompts local unless explicit user actions copy/share/handoff them.

Acceptance criteria:

- Pi can run the project validation workflow through structured project commands.
- Commands produce consistent summaries from report files and artifacts.
- The extension does not broaden product scope or add network behavior.

## Phase 8 — Safer task lifecycle automation

Make the existing task-card discipline easier to enforce.

Target files:

- `.github/pull_request_template.md`
- `scripts/check-task-reference.sh`
- `docs/DEBUGGING.md`

PR template should require:

- task file reference
- summary
- changed files
- checks run
- E2E/manual Android status
- privacy/local-first confirmation
- known gaps

Optional script behavior:

- Verify referenced `tasks/*.md` exists.
- Verify final response/checklist includes manual testing status.
- Do not block local development unless explicitly run.

Acceptance criteria:

- Every PR can be traced to a task card.
- Reviewers and agents can quickly see scope and validation status.
- The workflow does not stage, commit, push, reset, rebase, or clean automatically.

## Phase 9 — Native reproducibility automation

Close the config-plugin reproducibility gap without destructive prebuilds in the main working tree.

Target files:

- `scripts/validate-android-regeneration.sh`
- `docs/RELEASE_READINESS.md`
- `docs/DEBUGGING.md`

Script behavior:

1. Create a temporary copy outside the main working tree.
2. Run `npx expo prebuild --clean --no-install --platform android` only in the temp copy.
3. Compare generated Android manifest/resources/Kotlin templates against the expected checked-in/native-plugin contract.
4. Run Gradle debug build in the temp copy.
5. Optionally install and run native popup smoke from regenerated output.
6. Delete temp copy only if the script created it and cleanup is safe.

Acceptance criteria:

- Main working tree is never destructively prebuilt.
- Native process-text manifest/activity/resources are verified from regenerated output.
- Drift is reported clearly.
- The existing checked-in Android workflow remains valid until regeneration is proven end-to-end.

## Phase 10 — EAS readiness

Add EAS only after local scripts and CI baseline are stable.

Target files:

- `eas.json`
- optional `.eas/workflows/preview.yml`
- optional `.eas/workflows/release-candidate.yml`
- `docs/RELEASE_READINESS.md`

Suggested profiles:

- `development`: Android development build.
- `preview`: internal Android preview build.
- `production`: future release build, not automatically used for public release.

Suggested workflows:

- PR/main: continue using GitHub Actions for fast validation.
- Preview build: manually triggered EAS Build.
- Release candidate: validation report plus Android build plus manual checklist reminder.

Acceptance criteria:

- EAS config can produce Android builds.
- EAS does not imply app-store readiness.
- Release docs still require manual source-app matrix validation before public claims.

## Phase 11 — Visual QA upgrade

Improve visible UI validation beyond one-off screenshots.

Target files:

- `scripts/ai-ui-snapshot.sh`
- optional `scripts/ai-ui-compare.sh`
- `.gitignore`
- `docs/DEBUGGING.md`

Enhancements:

- Save snapshots under `.ai/ui/<task-id>/before` and `.ai/ui/<task-id>/after`.
- Capture screenshot, XML hierarchy, focus, device info, and logcat consistently.
- Add optional image comparison later.
- Keep screenshots local by default.

Acceptance criteria:

- User-visible UI tasks produce before/after artifacts when an Android device/emulator is available.
- Agents can inspect screenshot and hierarchy before patching UI issues.
- Docs clearly say screenshot artifacts are not a substitute for source-app manual validation.

## Phase 12 — Release-readiness gate

Create one final gate for demo or release-candidate checks.

Target files:

- `scripts/release-readiness-check.sh`
- `docs/RELEASE_READINESS.md`

Script should run:

- `npm run validate:all`
- `npm run validate:android`
- selected Maestro smoke set, when a device/emulator is available
- Expo config check
- `git diff --check`
- validation report generation

Script should print manual checks still required:

- source-app contextual menu exposure
- cold selected-text launch from a real source app
- already-running selected-text launch from a real source app
- copy payload
- share payload
- ChatGPT handoff payload, if installed
- no backend/API/telemetry/model submission

Acceptance criteria:

- The command produces an honest automated readiness report.
- It never claims app-store readiness by itself.
- Manual Android testing requirements remain explicit.

## Phase 13 — Task-request to commit prompt workflow

Connect the completed automation pieces into a Pi prompt workflow for AI-driven task execution.

Target files:

- `.pi/prompts/auto-task.md`
- `.pi/prompts/ship-task.md`

Workflow behavior:

1. Generate exactly one focused task card from a request.
2. Stop for explicit task acceptance before product implementation.
3. Implement only the accepted task scope.
4. Capture task-scoped before/after UI artifacts for visible UI work when an Android device/emulator is available.
5. Run canonical validation, focused E2E when relevant, and AI-readable validation reports.
6. Run the release-readiness gate for demo/release-candidate tasks.
7. Review the working tree against task scope and privacy/local-first constraints.
8. Stage only scoped files.
9. Commit only when `--commit` is requested and the user gives explicit final approval.
10. Never push automatically.

Acceptance criteria:

- `/auto-task "<request>"` documents the full task-request to commit-ready flow.
- `/ship-task <task-file>` is updated to use current validation reports, visual QA artifacts, and release-readiness gate commands.
- The workflow preserves the existing no-auto-commit guardrail unless explicit approval is given.
- Manual Android/source-app testing requirements remain explicit and cannot be inferred from automated checks.

## Recommended implementation order

1. Phase 1 — canonical validation scripts.
2. Phase 2 — Maestro wrapper scripts.
3. Phase 3 — validation reports.
4. Phase 4 — CI baseline.
5. Phase 5 — CI artifacts.
6. Phase 7 — Pi project extension.
7. Phase 9 — native regeneration validation.
8. Phase 6 — optional emulator E2E CI.
9. Phase 10 — EAS readiness.
10. Phase 11 — visual QA upgrade.
11. Phase 12 — release-readiness gate.
12. Phase 13 — task-request to commit prompt workflow.

## Definition of done for the workflow

The workflow is considered complete when a typical task can move through this path:

1. Task request is converted into exactly one focused task card in `tasks/`.
2. User explicitly accepts the generated task before product implementation starts.
3. Agent reads task, docs, and relevant files.
4. Agent implements a scoped diff.
5. `npm run validate:all` passes.
6. Native Android build passes when relevant.
7. Focused Maestro flow runs when user-visible mobile behavior changed and a device/emulator is available.
8. UI snapshot artifacts exist for visible UI changes when a device/emulator is available.
9. Validation report is generated.
10. Release-readiness gate runs for demo/release-candidate tasks.
11. CI passes.
12. Manual Android testing status is explicit.
13. Privacy/local-first constraints are preserved.
14. No selected text leaves the device except through explicit user copy/share/handoff.
15. Scoped files are staged intentionally.
16. Commit happens only when requested and explicitly approved; push never happens automatically.

## Non-goals

Do not include these unless a future task explicitly changes scope:

- backend infrastructure
- user accounts
- cloud sync
- telemetry or analytics
- OpenAI/model API execution
- direct ChatGPT/Claude/Gemini automation
- auto-submit into AI apps
- iOS support
- public prompt marketplace

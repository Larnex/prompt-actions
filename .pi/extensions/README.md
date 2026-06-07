# Mobile Workflow Pi Extension

Project-local Pi extension for Prompt Actions mobile validation workflows.

## Commands

- `/mobile-validate` — runs `npm run validate:report` and inserts a report summary into the editor.
- `/mobile-validate --all` — runs `npm run validate:report -- --all` for validation, Expo config, and Android build.
- `/mobile-e2e-native` — runs `npm run e2e:native:happy` and summarizes artifacts.
- `/mobile-e2e-native empty|long|polish|extra-long` — runs the matching native popup smoke wrapper.
- `/mobile-ui-snapshot` — runs `npm run ui:snapshot` and summarizes artifacts.
- `/mobile-release-readiness` — runs automated release-readiness checks and records manual Android gaps.
- `/mobile-task-status` — summarizes git status, recent task files, and the latest validation report.

## Tool

The extension also registers `mobile_workflow` for agent use with actions:

- `validate`
- `validate-all`
- `native-e2e-happy`
- `native-e2e-empty`
- `native-e2e-long`
- `native-e2e-polish`
- `native-e2e-extra-long`
- `ui-snapshot`
- `release-readiness`
- `task-status`

## Privacy and scope

These commands only run local project scripts and read local artifacts. They do not add backend services, telemetry, model API calls, direct AI-app automation, or auto-submit behavior.

The extension must not claim real source-app manual Android testing unless that status is explicitly recorded by the user or a command actually ran on a device/emulator.

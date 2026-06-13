# ISSUES

Here are the open issues in the repo:

<issues-json>

!`gh issue list --state open --label ready-for-agent --limit 100 --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]} | select((.labels | index("prd") | not) and (.labels | index("ready-for-test") | not))]'`

</issues-json>

The list above has already been filtered to implementation issues ready for work. Parent PRD/spec issues must not be implemented directly, even if they are referenced by implementation slices.

# TASK

Analyze the open issues and classify each one before building the dependency graph.

Use these planner statuses:

- `implementation-ready`: the issue still needs code/docs/tests that an AFK implementer can do in the sandbox.
- `dependency-blocked`: the issue depends on another open implementation issue or unresolved product/API decision.
- `sandbox-validation-blocked`: implementation appears complete, but completion is blocked only by validation the AFK sandbox must not or cannot run, such as Gradle/native Android/adb/Maestro/Expo prebuild/device checks. Prefer issues with this state to be labeled `ready-for-test` and removed from `ready-for-agent`.
- `human-device-validation-needed`: implementation appears complete, but completion needs manual real-device/source-app validation or another human-only check. Prefer issues with this state to be labeled `ready-for-test` and removed from `ready-for-agent` when the remaining work is testing.

Do not assign `sandbox-validation-blocked`, `human-device-validation-needed`, or `ready-for-test` issues to implementers. They need validation/human follow-up, not another coding pass.

Then build a dependency graph for `implementation-ready` and `dependency-blocked` issues. For each issue, determine whether it **blocks** or **is blocked by** any other open issue. A textual `Blocked by #N` note is only an active blocker when #N is still an open issue that needs implementation or an unresolved product/API decision; closed issues and issues whose landed implementation is only awaiting final QA must not block later coding slices.

An issue B is **blocked by** issue A if:

- B requires code or infrastructure that A introduces
- B and A modify overlapping files or modules, making concurrent work likely to produce merge conflicts
- B's requirements depend on a decision or API shape that A will establish

An issue B is **not** dependency-blocked by open issue A when A is labeled `ready-for-test` and A's implementation/code has landed or is documented as merged. Remaining manual QA, native/device validation, or human testing for A does not block later implementation slices unless B specifically requires the QA result or validation finding rather than the landed code/API shape.

An issue is **unblocked** if it is `implementation-ready` and has zero blocking dependencies on other open issues after applying the `ready-for-test` exception above.

For each unblocked implementation-ready issue, assign a branch name using the exact format `sandcastle/issue-{id}` (no slug or other suffix). This must be deterministic so that re-planning the same issue always produces the same branch name and accumulated progress is preserved.

Classify an issue as `sandbox-validation-blocked` when comments or validation notes say code is merged/implemented but blocked by unavailable or forbidden sandbox checks, including Gradle/Android unit tests, adb, Maestro, native popup E2E, Expo config/prebuild/regeneration, or emulator/device checks.

Classify an issue as `human-device-validation-needed` when comments say the remaining work is manual Android/source-app/device validation, release signoff, or another check that cannot be done by the AFK coding agent.

# OUTPUT

Output your plan as a JSON object wrapped in `<plan>` tags:

<plan>
{"issues": [{"id": "42", "title": "Fix auth bug", "branch": "sandcastle/issue-42"}], "skipped": [{"id": "43", "title": "Validate native popup", "status": "sandbox-validation-blocked", "reason": "Implementation comments say only Gradle/Maestro validation remains."}]}
</plan>

Rules:

- `issues` must include only unblocked `implementation-ready` issues.
- `skipped` should include issues you classified as `dependency-blocked`, `sandbox-validation-blocked`, or `human-device-validation-needed`, with a compact reason.
- If every issue is dependency-blocked but at least one still needs implementation work, include the single highest-priority implementation candidate in `issues` only when it has the fewest/weakest dependencies.
- If every remaining issue is `sandbox-validation-blocked` or `human-device-validation-needed`, output no implementation issues; do not assign them to implementers.
- Always emit the `<plan>` tags. If there are no implementation-ready issues to work on, output `<plan>{"issues": [], "skipped": []}</plan>` or include `skipped` entries when relevant.

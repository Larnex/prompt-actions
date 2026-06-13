# TASK

Fix issue {{TASK_ID}}: {{ISSUE_TITLE}}

Use the preloaded issue/parent-PRD context below as the source of truth for task scope. Do **not** start by calling `gh issue view` for this issue or its parent PRD; Sandcastle already fetched and compacted that context to avoid repeatedly dumping huge issue bodies into the agent context. Only query GitHub if the preloaded context is missing, internally inconsistent, or you need to post a final blocker/status comment. Do not fetch parent PRD comments unless the current issue explicitly references a specific parent comment.

<task-context>
{{TASK_CONTEXT}}
</task-context>

Only work on the issue specified.

Work on branch {{BRANCH}}. Make commits and run tests.

# CONTEXT

Here are the last 10 commits:

<recent-commits>

!`git log -n 10 --format="%H%n%ad%n%B---" --date=short`

</recent-commits>

# EXPLORATION

Explore only task-relevant files. Exclude `.git`, `node_modules`, build outputs, and archives. Avoid broad listings that include unrelated generated files.

Pay extra attention to test files that touch the relevant parts of the code.

# EXECUTION

If applicable, use RGR to complete the task.

1. RED: write one test
2. GREEN: write the implementation to pass that test
3. REPEAT until done
4. REFACTOR the code

# FEEDBACK LOOPS

Before committing, run the smallest complete validation set that is safe for this Sandcastle environment:

1. Always run `npm run typecheck` and `npm run test`.
2. Do **not** run long native Android, Gradle, adb, Maestro, Expo prebuild/regeneration, or device/emulator checks from the AFK agent unless the current issue explicitly scopes that command and the command is already known to finish quickly in this sandbox.
3. For native Android/Kotlin, selected-text popup, Expo config/prebuild, or device/E2E-covered changes, inspect the relevant files/tests and document the exact native/manual validation that remains required instead of attempting broad commands such as:
   - `cd android && ./gradlew :app:testDebugUnitTest`
   - `npm run validate:android`
   - `npm run validate:all`
   - `npm run e2e:*`
   - adb/Maestro smoke flows
4. If a required native/device validation is needed for acceptance, leave a GitHub issue comment describing what changed, which command/manual check is still required, and why the AFK sandbox did not run it. Treat that as blocked for completion unless the issue explicitly allows documentation-only validation.

Generic TypeScript/Vitest validation is enough only for TypeScript-only changes. It is not proof of native Android or real source-app behavior.

# COMMIT

Make a git commit. The commit message must:

1. Include task completed + PRD reference
2. Key decisions made
3. Files changed
4. Blockers or notes for next iteration

Keep it concise.

# THE ISSUE

If implementation is complete but native/manual/device validation remains, do not keep coding and do not mark the task blocked. Instead:

1. Leave a GitHub issue comment titled/testing-scoped in plain text that lists exactly what to test, including commands/manual flows and expected evidence.
2. Move the issue out of autonomous pickup: `gh issue edit {{TASK_ID}} --remove-label ready-for-agent --add-label ready-for-test`.
3. Output a structured `<task-result>` with `status: "ready-for-test"` so Sandcastle can review/merge the implementation and continue to the next issue. The user will run all testing later in one batch.

If the task is not implementable because of missing product decisions, failing TypeScript/unit validation, unresolved code correctness problems, or another issue that needs more coding rather than testing, leave a blocker comment, output `status: "blocked"`, and stop. Do not output `status: "complete"` for a partially complete task, even if useful commits were made.

Do not close the issue - this will be done later.

Only output `status: "complete"` when all of these are true:

1. Every acceptance criterion in the issue is implemented.
2. Every acceptance checklist item is checked off in code, issue comment, or a validation note.
3. Required validation for the touched area has actually run and passed, or the issue explicitly scopes it out.
4. Any manual/source-app/device testing status is stated honestly.
5. No required check is merely deferred to the later human/native testing batch.

If Android unit tests, adb/Maestro smoke tests, UI snapshots, real source-app selected-text checks, or any other native/manual/device validation is still required, output `status: "ready-for-test"` after adding the issue comment and `ready-for-test` label. Use `status: "blocked"` only for problems that require more implementation or product input before testing can proceed.

Your final response must include exactly one JSON object wrapped in `<task-result>` tags. Use this shape:

<task-result>
{"status":"complete","summary":"Implemented issue 42 and validated typecheck/test."}
</task-result>

or:

<task-result>
{"status":"ready-for-test","summary":"Implemented and committed issue 42; native/manual validation is queued for the user's testing batch.","reason":"Requires Android popup smoke and UI snapshot outside the AFK sandbox."}
</task-result>

or:

<task-result>
{"status":"blocked","summary":"Could not implement issue 42 safely.","reason":"Missing product decision or failing local TypeScript/unit validation."}
</task-result>

# FINAL RULES

ONLY WORK ON A SINGLE TASK.

# TASK

Review the code changes on branch `{{BRANCH}}` and improve code clarity, consistency, and maintainability while preserving exact functionality.

# CONTEXT

## Branch diff

!`git diff {{TARGET_BRANCH}}...{{BRANCH}}`

## Commits on this branch

!`git log {{TARGET_BRANCH}}..{{BRANCH}} --oneline`

# REVIEW PROCESS

1. **Understand the change**: Read the diff and commits above to understand the intent.

2. **Analyze for improvements**: Look for opportunities to:
   - Reduce unnecessary complexity and nesting
   - Eliminate redundant code and abstractions
   - Improve readability through clear variable and function names
   - Consolidate related logic
   - Remove unnecessary comments that describe obvious code
   - Avoid nested ternary operators - prefer switch statements or if/else chains
   - Choose clarity over brevity - explicit code is often better than overly compact code

3. **Check correctness**:
   - Does the implementation match the intent? Are edge cases handled?
   - Are new/changed behaviours covered by tests?
   - Are there unsafe casts, `any` types, or unchecked assumptions?
   - Does the change introduce injection vulnerabilities, credential leaks, or other security issues?

4. **Maintain balance**: Avoid over-simplification that could:
   - Reduce code clarity or maintainability
   - Create overly clever solutions that are hard to understand
   - Combine too many concerns into single functions or components
   - Remove helpful abstractions that improve code organization
   - Make the code harder to debug or extend

5. **Apply project standards**: Follow the coding standards defined in @.sandcastle/CODING_STANDARDS.md

6. **Preserve functionality**: Never change what the code does - only how it does it. All original features, outputs, and behaviors must remain intact.

# EXECUTION

If you find improvements to make:

1. Make the changes directly on this branch
2. Run `npm run typecheck` and `npm run test` to ensure nothing is broken
3. Do **not** run long native Android, Gradle, adb, Maestro, Expo prebuild/regeneration, or device/emulator checks from the AFK reviewer unless the command is explicitly scoped and already known to finish quickly in this sandbox. For native/device-covered changes, verify that the implementer documented the required manual/native validation instead.
4. Commit describing the refinements

If the code is already clean and well-structured, do not make unnecessary changes. Still verify that the implementer left concrete acceptance/validation evidence for the issue.

Only output `status: "complete"` after review is complete and no validation is deferred. If the implementation is good but native/manual/device validation remains, verify that the implementer left a concrete testing comment and moved the issue to `ready-for-test`, then output `status: "ready-for-test"`. If you discover correctness problems, missing acceptance coverage, or missing local TypeScript/unit validation that requires more coding before testing, comment on the issue with the blocker, output `status: "blocked"`, and stop.

Your final response must include exactly one JSON object wrapped in `<task-result>` tags. Use this shape:

<task-result>
{"status":"complete","summary":"Review complete; branch is ready to merge."}
</task-result>

or:

<task-result>
{"status":"ready-for-test","summary":"Review complete; branch can merge but native/manual validation remains queued.","reason":"Issue has a concrete ready-for-test comment and label."}
</task-result>

or:

<task-result>
{"status":"blocked","summary":"Review found a code or local validation blocker.","reason":"Acceptance coverage or local checks are missing before testing can proceed."}
</task-result>

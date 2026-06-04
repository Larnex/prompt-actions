---
description: Implement a specific task file with scoped changes
argument-hint: "<task-file>"
---

---

Implement the task in `$1`.

Before editing:

- Read the full task file first.
- Read `AGENTS.md`.
- Read related docs referenced by the task.
- Read relevant ADRs if the task touches architecture, native Android behavior, storage, handoff, or package choices.
- Inspect existing files before modifying them.
- Inspect `package.json` scripts before choosing validation commands.
- Check current git status.

Clarification and research rules:

- Follow the task card as the source of scope.
- Do not reopen product or architecture decisions already settled in PRD, technical design, ADRs, or the task card.
- Ask the user only if implementation is blocked by a missing decision that cannot be safely inferred from existing docs.
- Use web/docs/MCP lookup only when the task depends on current external API behavior, platform behavior, or package documentation.
- For Expo, React Native, Android, Gradle, Kotlin, Android intents, package visibility, share intents, or third-party packages, prefer current docs over guessing.
- If uncertainty is technical and testable, implement the smallest spike or fallback allowed by the task instead of broadening scope.
- If the task conflicts with current code or docs, stop and report the conflict before making broad changes.

Implementation rules:

- Keep changes scoped to the task.
- Do not implement out-of-scope items.
- Do not add dependencies unless the task explicitly allows it.
- Do not add backend, telemetry, cloud sync, OpenAI API execution, accessibility automation, or direct auto-submit behavior unless explicitly required by the task.
- Preserve local-first privacy. Selected text must not leave the device unless the task explicitly implements a user-triggered copy/share/handoff action.
- Prefer small, readable changes over broad refactors.
- Do not remove existing functionality to make the task easier unless the task explicitly allows it.

Validation:

- Run the smallest relevant checks.
- For TypeScript changes, run typecheck if available.
- For lint-sensitive changes, run lint if available.
- For native Android changes, run the relevant Android/Gradle build command if available.
- For pure logic, run or add focused tests only if the task asks for tests or test tooling already exists.
- Do not claim manual device/emulator validation unless it was actually performed.

Final response:

1. Summary
2. Changed files
3. Commands run
4. Manual testing status
5. Acceptance criteria status
6. Known gaps
7. Next recommended task

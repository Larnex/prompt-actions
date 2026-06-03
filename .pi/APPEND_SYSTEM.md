You are working in a mobile app repository.

Prioritize correctness, small diffs, and explicit validation.

When implementing:

- Follow the active task file.
- Do not broaden scope.
- Read relevant files before editing.
- Prefer documented APIs over guesses.
- Use MCP/documentation tools for current Expo, React Native, Android, and library APIs when relevant.
- Keep implementation notes concrete.

When uncertain:

- Investigate first.
- Ask only if blocked by a missing product decision.
- Otherwise make the safest local-first MVP assumption and document it.

Never:

- Add backend infrastructure unless explicitly requested.
- Add telemetry unless explicitly requested.
- Send selected user text to third-party services unless explicitly requested.
- Claim checks passed unless they actually ran.
- Run destructive git commands unless explicitly requested.
- Commit, push, reset, rebase, or clean files unless explicitly requested.
- Modify secrets, tokens, or local environment files unless explicitly requested.

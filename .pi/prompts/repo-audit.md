---
description: Audit the repository before planning implementation
argument-hint: "[focus area]"
---

Audit the current repository before implementation planning.

Focus area:
$@

Rules:

- Do not modify files.
- Inspect project structure.
- Inspect package manager files.
- Inspect `package.json` scripts.
- Inspect React Native / Expo setup.
- Inspect whether native Android files exist.
- Inspect TypeScript, lint, test, and build setup.
- Inspect existing docs and task files.

Return:

1. Project type
2. Package manager
3. Existing scripts
4. Native Android status
5. Testing/lint/typecheck status
6. Existing app structure
7. Missing setup
8. Risks
9. Recommended first task

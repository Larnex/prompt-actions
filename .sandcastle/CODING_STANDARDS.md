# Coding Standards

These standards are loaded by the reviewer agent. Apply them to React Native TypeScript, Expo, and checked-in Android/Kotlin code in this repository.

## Source of truth and scope

- Android selected-text flow is core: keep `ACTION_PROCESS_TEXT` behavior local-first, explicit, and fast.
- Treat archived docs as historical reference only unless a task explicitly revives them.
- Do not add backend, telemetry, model/API execution, or iOS behavior unless the task explicitly asks for it.

## Privacy and product safety

- Selected text must stay on device unless the user explicitly copies, shares, or opens a handoff target.
- Do not auto-submit into ChatGPT, Claude, Gemini, browsers, or any AI app.
- Do not log selected text, generated prompt bodies, clipboard payloads, or other user content.
- Native and React Native surfaces must fail safely when templates, settings, or SQLite data are missing/unreadable.
- User-facing UI should describe product behavior, not implementation internals such as SQLite, package names, debug controls, or native popup plumbing.

## TypeScript and React Native style

- Use TypeScript for app code. Keep `strict` type safety; avoid `any` unless there is a documented boundary or third-party interop reason.
- Prefer small pure functions for template, history, settings, filtering, formatting, interpolation, and storage mapping logic.
- Keep pure logic in `.ts` files with unit tests where practical; keep `.tsx` components focused on rendering and interaction wiring.
- Use named exports for shared feature utilities and UI components unless an existing file pattern requires otherwise.
- Use discriminated unions or explicit result types for recoverable states instead of throwing for normal empty/error states.
- Keep React component props typed with local `type ComponentProps = { ... }` aliases.
- Use `useMemo`/`useCallback` only when they protect meaningful derived data, stable dependencies, or expensive work; do not add them mechanically.
- Keep styles in `StyleSheet.create` near the component unless the style is part of the shared design system.
- Prefer React Native primitives and Expo-supported APIs already present in the repo. Do not add dependencies without task scope and explanation.
- Give interactive elements clear `accessibilityRole` and useful `accessibilityLabel` values.

## React Native architecture

- Keep feature code under `src/features/<feature>/`; shared primitives belong under `src/shared/`.
- Preserve the two-surface architecture:
  - Native Android popup owns the fast selected-text runtime.
  - React Native owns template/history/favorites/settings management.
- Do not require React Native bridge startup for the native selected-text popup path.
- Storage contract changes must inspect both RN SQLite adapters and native Kotlin readers before editing.
- Schema, migration, and default-template changes must be backward-compatible or include an explicit fallback path.
- Keep local-first behavior: no network calls for prompt generation or template application.

## Android/Kotlin style

- Follow Google Android Kotlin style conventions: clear package structure, idiomatic Kotlin, 2-space indentation as used in existing files, and concise null handling.
- Keep native code under `android/app/src/main/java/com/promptactions/app/` and mirrored plugin source under `plugins/android/` in sync when applicable.
- Keep `ProcessTextPopupActivity` focused on selected-text intent handling and popup UI; move reusable rendering, storage, target detection, and state parsing into focused helper classes/files.
- Native popup code must handle:
  - empty or blank selected text,
  - very long selected text,
  - missing/unreadable SQLite data,
  - no enabled templates,
  - missing target apps or failed handoff intents.
- Use Android resources for app strings where practical, especially user-visible repeated text.
- Prefer explicit intents and Android-supported sharing/copy APIs. Do not rely on undocumented AI-app deep links as required behavior.
- Avoid leaking Activity contexts; keep long-running work out of Activity UI code unless lifecycle-safe.
- Do not store durable app state only in Activity fields; Android components can be recreated or launched independently.
- When changing manifest, intent filters, activities, permissions, or exported components, document the security and selected-text behavior impact.

## Data and storage

- RN storage uses `expo-sqlite`; native Kotlin reads the shared local database directly.
- Keep storage types, SQLite rows, and native reader expectations aligned.
- Use stable IDs for templates/history/settings records.
- Keep migrations deterministic and idempotent.
- Native readers must tolerate missing columns/tables and fall back to bundled defaults where appropriate.
- Never introduce remote persistence, sync, or accounts without explicit task scope.

## Testing standards

- Add or update unit tests for pure logic changes: interpolation, grouping/filtering, storage type mapping, history/settings display helpers, template editor state, and edge cases.
- Use descriptive test names that state behavior and condition.
- For UI changes, preserve or improve accessibility labels used by tests and Maestro flows.
- For native selected-text behavior, prefer the existing native E2E smoke scripts/Maestro flows when the change affects popup launch, empty text, long text, copy/share/handoff, or visual polish.
- Do not weaken or delete failing tests unless replacing them with equivalent or stronger behavioral coverage.
- After code changes, run the smallest relevant check, usually one or more of:
  - `npm run typecheck`
  - `npm run lint`
  - `npm run test`
  - `npm run validate`
  - `npm run validate:android`
  - relevant `npm run e2e:*` script
- Never claim manual Android source-app testing happened unless it actually did.

## Review checklist

- Does the change preserve local-first privacy and explicit user handoff?
- Does it keep native selected-text runtime independent from React Native startup?
- Are TypeScript types strict and meaningful, with no avoidable `any`?
- Are storage changes compatible across RN and native Kotlin readers?
- Are empty, missing-data, and long-text states handled gracefully?
- Are user-facing strings product-oriented and free of debug/implementation jargon?
- Are tests/checks appropriate for the changed surface?

## Reference standards used

- React Native docs: TypeScript, accessibility, and testing overview.
- Expo docs: TypeScript, ESLint/formatting, and unit testing guidance.
- Android Developers: app architecture, data layer, security checklist, Kotlin style guide, and coroutine/lifecycle testing guidance.

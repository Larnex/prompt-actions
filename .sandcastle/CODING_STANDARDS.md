# Coding Standards

These standards are loaded by the reviewer agent. They complement, but do not replace, `AGENTS.md`, `docs/PRODUCT_SEED.md`, and `CONTEXT.md`.

Use this file for code-quality review criteria. Use the other docs for product scope, architecture orientation, and validation command discovery.

## Scope boundaries for review

- Review only React Native TypeScript, Expo configuration, and checked-in Android/Kotlin code in this repository.
- Flag changes that broaden scope beyond the task, especially new dependencies, backend/remote behavior, telemetry, model/API execution, or new platform behavior.

## Privacy and product safety checks

- Do not log selected text, generated prompt bodies, clipboard payloads, or other user content.
- Any movement of user content out of the app must be explicit and user-triggered: copy, share, or open a handoff target.
- Native and React Native surfaces must fail safely when templates, settings, or SQLite data are missing/unreadable.
- User-facing UI should describe product behavior, not implementation internals such as SQLite, package names, debug controls, or native popup plumbing.

## TypeScript and React Native style

- Keep `strict` type safety; avoid `any` unless there is a documented boundary or third-party interop reason.
- Prefer small pure functions for template, history, settings, filtering, formatting, interpolation, and storage mapping logic.
- Keep pure logic in `.ts` files with unit tests where practical; keep `.tsx` components focused on rendering and interaction wiring.
- Use named exports for shared feature utilities and UI components unless an existing file pattern requires otherwise.
- Use discriminated unions or explicit result types for recoverable states instead of throwing for normal empty/error states.
- Keep React component props typed with local `type ComponentProps = { ... }` aliases.
- Use `useMemo`/`useCallback` only when they protect meaningful derived data, stable dependencies, or expensive work; do not add them mechanically.
- Keep styles in `StyleSheet.create` near the component unless the style is part of the shared design system.
- Prefer React Native primitives and Expo-supported APIs already present in the repo. Do not add dependencies without task scope and explanation.
- Give interactive elements clear `accessibilityRole` and useful `accessibilityLabel` values.

## React Native and native boundary

- Preserve the boundary described in `CONTEXT.md`: React Native owns management screens; native Android owns the fast selected-text popup runtime.
- Do not require React Native bridge startup for the native selected-text popup path.
- Storage contract changes must inspect and keep aligned both React Native SQLite adapters and native Kotlin readers.
- Schema, migration, and default-template changes must be backward-compatible or include an explicit fallback path.

## Android/Kotlin style

- Follow Google Android Kotlin style conventions: clear package structure, idiomatic Kotlin, 2-space indentation as used in existing files, and concise null handling.
- Keep native code under `android/app/src/main/java/com/promptactions/app/` and mirrored plugin source under `plugins/android/` in sync when applicable.
- Keep `ProcessTextPopupActivity` focused on selected-text intent handling and popup UI; move reusable rendering, storage, target detection, and state parsing into focused helper classes/files.
- Native popup code must handle empty text, very long text, missing/unreadable local data, no enabled templates, and missing or failed handoff targets.
- Use Android resources for app strings where practical, especially user-visible repeated text.
- Prefer explicit intents and Android-supported sharing/copy APIs. Do not rely on undocumented AI-app deep links as required behavior.
- Avoid leaking Activity contexts; keep long-running work out of Activity UI code unless lifecycle-safe.
- Do not store durable app state only in Activity fields; Android components can be recreated or launched independently.
- When changing manifest, intent filters, activities, permissions, or exported components, document the security and selected-text behavior impact.

## Data and storage

- Use stable IDs for templates/history/settings records.
- Keep migrations deterministic and idempotent.
- Native readers must tolerate missing columns/tables and fall back to bundled defaults where appropriate.

## Testing standards

- For non-trivial behavior changes or bug fixes, prefer using the `/tdd` workflow: write or update a failing test first, make the smallest implementation change, then refactor while keeping checks green.
- Add or update unit tests for pure logic changes: interpolation, grouping/filtering, storage type mapping, history/settings display helpers, template editor state, and edge cases.
- Use descriptive test names that state behavior and condition.
- For UI changes, preserve or improve accessibility labels used by tests and Maestro flows.
- For native selected-text behavior, prefer the existing native E2E smoke scripts/Maestro flows when the change affects popup launch, empty text, long text, copy/share/handoff, or visual polish.
- Do not weaken or delete failing tests unless replacing them with equivalent or stronger behavioral coverage.
- After code changes, run the smallest relevant check from `package.json`/`CONTEXT.md`, and report exactly what ran.
- Never claim manual Android source-app testing happened unless it actually did.

## Review checklist

- Does the change preserve local-first privacy and explicit user handoff?
- Does it keep native selected-text runtime independent from React Native startup?
- Are TypeScript types strict and meaningful, with no avoidable `any`?
- Are storage changes compatible across React Native and native Kotlin readers?
- Are empty, missing-data, and long-text states handled gracefully?
- Are user-facing strings product-oriented and free of debug/implementation jargon?
- Are tests/checks appropriate for the changed surface?

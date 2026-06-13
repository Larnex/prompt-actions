# Coding Standards

These standards are strictly for code design review. They should describe how code should be shaped, not where product requirements or project instructions live.

---

Keep the selected-text runtime local, explicit, and user-controlled. Code must not move selected text, generated prompt bodies, clipboard payloads, or other user content across a process/app/network boundary unless the user explicitly triggers that handoff.

No code path should auto-submit user content into ChatGPT, Claude, Gemini, browsers, or another target app. Handoff code should prepare content and let the user decide what happens next.

---

Preserve the native/RN boundary. The native Android selected-text popup is the fast runtime path; React Native owns management UI for templates, history, favorites, and settings.

Do not make the selected-text popup depend on React Native bridge startup. If a change requires React Native to be alive before selected text can be handled, treat that as a design regression.

---

Storage contracts must be compatible from both sides. React Native writes local SQLite data; native Kotlin reads it directly. Any schema, migration, default-template, settings, or row-shape change must be designed so older/missing/unreadable data fails safely.

Native readers should tolerate missing tables, missing columns, malformed rows, disabled templates, and empty result sets. Prefer explicit fallback values over exceptions for normal recoverable states.

---

Prefer small pure functions for template interpolation, grouping/filtering, settings formatting, history formatting, storage mapping, and editor state transitions.

Keep pure logic in `.ts` files. Keep `.tsx` components focused on rendering and interaction wiring. A component that performs storage mapping, text interpolation, and view rendering in one place should be split.

---

Use TypeScript strictly. Avoid `any` unless it documents a real boundary such as third-party interop or untyped native data.

Prefer explicit result types, discriminated unions, and narrow parsed types over throwing for normal empty/error states. Optional parameters should be scrutinized carefully; omitted options are a common source of bugs. Prefer a required options object when behavior has more than one meaningful mode.

---

Public shared functions, exported types, and reusable components should have clear names and narrow interfaces. Prefer deep modules: small public surface, deeper implementation behind it.

Avoid shallow pass-through modules that expose many methods, many flags, or implementation details. When adding an API, ask whether one simpler method can hide more complexity.

---

Accept dependencies; do not create hard-to-replace dependencies inside logic that needs tests. Storage, time, randomness, clipboard/share APIs, target-app detection, and native bridges should be passed through narrow boundaries where practical.

Do not add test-only `@internal` escape hatches or underscored override props to production types. If behavior needs different dependencies in tests and production, design an explicit dependency/config boundary.

---

Use React Native primitives and Expo-supported APIs already present in the project. Do not introduce new dependencies for convenience when a small local function or existing API is enough.

Use `useMemo` and `useCallback` only when they protect meaningful derived data, stable dependencies, or expensive work. Do not add them mechanically.

Keep component styles local with `StyleSheet.create` unless the style is part of a shared design primitive.

---

Interactive elements should have clear accessibility roles and labels. Tests and users should be able to identify actions by behavior-oriented labels, not implementation names.

User-facing strings should describe product behavior. Avoid exposing implementation terms like database names, package names, debug controls, or native plumbing unless the screen is explicitly developer-facing.

---

Keep `ProcessTextPopupActivity` focused on receiving selected text, rendering the popup, and coordinating user actions.

Move reusable native behavior into focused helpers: template rendering, local storage reading, target detection, fallback data, and handoff intent construction.

Native popup code must handle blank selected text, very long selected text, missing local data, no enabled templates, missing handoff targets, and failed handoff intents.

---

When writing Kotlin, follow idiomatic Android Kotlin: concise null handling, clear package structure, lifecycle-safe work, and no leaked Activity contexts.

Do not store durable app state only in Activity fields. Android components can be recreated or launched independently.

Use Android resources for repeated user-visible native strings where practical.

---

Prefer explicit intents and Android-supported copy/share/open flows. Do not rely on undocumented third-party deep links as required behavior.

When changing manifest entries, intent filters, activities, permissions, or exported components, document the security and selected-text behavior impact in the change itself.

---

Mirrored native/plugin code must stay in sync. If Android behavior is represented in both app source and plugin source, update both or make the reason for not doing so explicit.

---

## Testing

### Core principle

Tests verify behavior through public interfaces, not implementation details. Code can change internally; tests should break only when behavior changes.

### TDD workflow

For non-trivial behavior changes or bug fixes, prefer the `/tdd` workflow. Use one vertical slice at a time:

```text
RED→GREEN: test1→impl1
RED→GREEN: test2→impl2
RED→GREEN: test3→impl3
```

Do not write all tests first and then all implementation. Each test should respond to what was learned in the previous cycle. Never refactor while red; get to green first.

### Good tests

Good tests exercise observable behavior through public APIs or user-visible surfaces.

```ts
test("applies a template to selected text", () => {
  const prompt = applyTemplate(summaryTemplate, "Long article text");
  expect(prompt).toContain("Long article text");
});
```

Good tests:

- Test behavior callers or users care about.
- Use public functions, screens, or flows.
- Survive internal refactors.
- Have names that describe behavior and condition.
- Prefer one logical assertion per test.

### Bad tests

```ts
test("template picker calls mapTemplateRows", () => {
  const mapper = jest.fn();
  renderTemplatePicker({ mapper });
  expect(mapper).toHaveBeenCalledTimes(1);
});
```

Red flags:

- Mocking internal collaborators.
- Testing private methods.
- Asserting internal call counts or call order.
- Test names that describe how code works instead of what behavior exists.
- Tests that fail after a refactor where behavior did not change.
- Verifying through storage internals when a public retrieval path exists.

### Mocking

Mock at system boundaries only:

- Native bridges.
- Clipboard/share APIs.
- File system or SQLite when a real instance is impractical.
- Time and randomness.
- Third-party apps or OS handoff targets.

Never mock this project’s own internal modules just to assert they were called. If a unit is hard to test without mocking internals, redesign the interface.

### Coverage expectations

Add or update unit tests for pure logic changes: interpolation, grouping/filtering, storage type mapping, history/settings display helpers, template editor state, and edge cases.

For UI changes, preserve or improve accessibility labels used by tests and E2E flows.

For native selected-text behavior, prefer native E2E smoke coverage when the change affects popup launch, empty text, long text, copy/share/handoff, or visual polish.

Do not weaken or delete failing tests unless replacing them with equivalent or stronger behavioral coverage.

---

## Interface Design

### Deep modules

Prefer deep modules: a small interface hiding meaningful implementation complexity.

Avoid shallow modules: large interfaces with many flags or methods that simply pass through to thin implementation.

### Design for testability

1. Accept dependencies instead of constructing them inside business logic.
2. Return results where practical instead of producing hidden side effects.
3. Keep public surfaces small: fewer methods, fewer parameters, fewer test cases.
4. Keep platform-specific behavior behind narrow boundaries.
5. Keep provider/target-specific logic separate unless the shared code is pure and platform-agnostic.

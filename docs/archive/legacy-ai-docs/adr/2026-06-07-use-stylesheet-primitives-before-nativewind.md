# ADR: Use StyleSheet Primitives Before NativeWind

## Status

Accepted

## Context

The React Native management UI is being redesigned into a cleaner product surface for Templates, History, Favorites, and Settings. The desired UI direction can be implemented either with NativeWind plus custom components or with React Native `StyleSheet` primitives first.

The current project is an Android-only Expo development-build app with a single `App.tsx`, no Tailwind/NativeWind/Babel/Metro styling setup, checked-in native Android code, and existing validation through TypeScript, ESLint, Vitest, Gradle, and Maestro. The next refactor already carries risk from splitting `App.tsx`, adding navigation, updating Maestro selectors, and preserving shared SQLite behavior. Styling setup should not become a second infrastructure migration unless it clearly pays for itself.

## Options Considered

1. Add NativeWind now
   - Matches the preferred future styling stack.
   - Speeds up utility-style UI iteration once configured.
   - Requires dependency/config setup and validation before the UI refactor can proceed.

2. Use custom `StyleSheet` primitives first
   - Uses existing React Native APIs and no new styling dependencies.
   - Keeps the first redesign slice focused on component boundaries, navigation, and product UX.
   - Can still create reusable design primitives for colors, spacing, typography, rows, cards, buttons, and toggles.

3. Mix NativeWind and StyleSheet immediately
   - Allows gradual adoption.
   - Risks inconsistent styling patterns during the refactor and makes code review harder.

## Decision

Use custom React Native `StyleSheet` primitives first for the RN redesign.

Create a small design-system layer with typed constants and reusable components. Defer NativeWind until after the app shell, compact Templates screen, and editor/detail flow are stable, or until a future task proves the utility-class workflow is worth the setup cost.

## Consequences

Positive:

- Avoids new styling dependencies during the highest-risk refactor.
- Keeps validation limited to existing Expo/RN tooling.
- Makes the first UI redesign tasks smaller and easier to review.
- Works with the current single-entry app while navigation and component extraction are introduced.
- Still supports a polished reference-style UI through shared primitives.

Negative:

- More verbose style objects than NativeWind utility classes.
- Future NativeWind adoption may require migrating some component styles.
- Less alignment with the originally recommended styling stack in the short term.
- Design consistency depends on discipline around shared primitives instead of utility classes.

## Validation

This decision works if:

- The redesigned app shell and Templates screen can match the reference direction using shared `StyleSheet` primitives.
- No Tailwind/NativeWind/Babel/Metro setup is needed for the first redesign slice.
- `npm run typecheck`, `npm run lint`, and `npm run test` pass after introducing the primitives.
- Maestro flows remain updateable with stable `testID`/accessibility selectors.
- Styles remain centralized enough that repeated colors, spacing, typography, and row/card patterns do not spread across unrelated files.

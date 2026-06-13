# ADR: Use React Navigation for React Native Management UI

## Status

Accepted

## Context

The React Native app is being redesigned from a single large management/debug-style screen into a cleaner product UI with top-level areas such as Templates, History, Favorites, and Settings, plus template editor/detail flows.

The project is currently an Android-only Expo development-build app with `main` set to `expo/AppEntry.js`, a single root `App.tsx`, no `app/` directory, checked-in native Android code, and a native Kotlin popup that handles `ACTION_PROCESS_TEXT`. The navigation choice should support the RN management surface without disturbing native selected-text routing, Expo dev-client startup, shared SQLite storage, or existing Maestro flows more than necessary.

## Options Considered

1. Keep explicit in-app section state only
   - Lowest dependency cost.
   - Works for a simple segmented UI.
   - Becomes awkward for editor/detail flows, back behavior, and deep screen organization.

2. Use Expo Router
   - Strong Expo convention and file-based routing.
   - Good for larger multi-route apps.
   - Requires introducing an `app/` directory and changing the routing model from the current single `App.tsx`/`expo/AppEntry.js` structure, which is a larger migration during a UI refactor.

3. Use React Navigation
   - Standard React Native navigation library.
   - Supports bottom tabs and native-stack-style editor/detail flows.
   - Can be introduced incrementally from the existing `App.tsx` entry point.
   - Adds navigation dependencies, but avoids a file-router migration.

## Decision

Use React Navigation for the React Native management UI redesign.

Start with a small navigation tree for the management surface:

- Templates
- History
- Favorites
- Settings
- Template editor/detail flow

Keep the native Kotlin popup as the selected-text runtime surface. Do not route Android `ACTION_PROCESS_TEXT` through React Navigation.

## Consequences

Positive:

- Smaller migration from the current single-entry React Native app than Expo Router.
- Supports the reference UI direction with bottom navigation and editor/detail screens.
- Keeps native Android process-text routing isolated from RN navigation.
- Allows gradual extraction from `App.tsx` into screens/components.
- Easier to preserve current Expo dev-client entry and shared SQLite initialization during refactor.

Negative:

- Adds navigation dependencies and setup work.
- Maestro flows and startup selectors will need updates.
- Does not adopt Expo Router's file-based conventions, so future Expo Router migration would be separate work.
- Navigation state and storage initialization boundaries must be designed carefully to avoid duplicating loads or stale state.

## Validation

This decision works if:

- App icon launch still opens the React Native management UI.
- Android selected-text entry still opens `ProcessTextPopupActivity`, not the RN navigator.
- Templates, History, Favorites, Settings, and Template editor/detail are reachable through React Navigation.
- Existing template CRUD, popup-enabled toggles, favorites, history actions, settings toggles, and reset defaults continue to persist through SQLite.
- `npm run typecheck`, `npm run lint`, and `npm run test` pass after navigation setup.
- Updated Maestro flows can reliably open the development build and reach the redesigned management UI.

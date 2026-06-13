# ADR: Use SQLite for Shared Local Template and Settings Storage

## Status

Accepted and implemented.

React Native uses `expo-sqlite`, and the native popup reads the shared app-local SQLite database directly.

## Context

Prompt Actions needs one local storage layer that both the native Kotlin contextual popup and the React Native full app can access. The popup must read enabled templates and handoff/settings quickly without loading the React Native bridge, while the full app will manage templates, settings, and later prompt history.

Project constraints:

- Android-first Expo development build; Expo Go is not the target runtime for native popup validation.
- Local-first privacy: selected text, templates, settings, and history stay on-device unless the user explicitly shares/copies/hands off content.
- No backend, cloud sync, account, telemetry, or model API for the MVP.
- Storage should support template ordering, enabled/favorite state, settings, and local history without a second migration soon.

## Options Considered

- SharedPreferences or DataStore with JSON blobs and a React Native bridge.
  - Simple native access for settings and small template lists.
  - Becomes awkward for prompt history, filtering, ordering, and schema changes.

- MMKV shared key-value storage.
  - Fast and has React Native support.
  - Adds a native dependency and still requires verifying Kotlin and React Native access the same storage instance safely.

- SQLite through `expo-sqlite` for React Native plus native Android SQLite access for the popup.
  - Fits structured templates, settings, ordering, and future prompt history.
  - Adds schema/migration work and requires agreeing on database path/table contracts.

## Decision

Use SQLite as the shared local storage for templates, settings, AI handoff targets, and prompt history.

React Native uses `expo-sqlite`. The native Kotlin popup reads the same app-local SQLite database directly through Android SQLite APIs, behind native storage code. The current schema covers templates, settings, AI handoff targets, and prompt history; hardcoded native templates remain only as a fallback when shared storage is missing, unreadable, or has no enabled templates.

## Consequences

Positive:

- One durable local source of truth for native popup and React Native management UI.
- Better fit for template ordering, enabled/favorite flags, history, and future search than key-value JSON blobs.
- Avoids backend/cloud sync while preserving local-first privacy.
- Uses an Expo-documented storage package on the React Native side.

Negative:

- More setup than key-value storage.
- Requires schema versioning and migrations.
- Native and React Native code must share table contracts carefully.
- Popup reads must stay lightweight so the selected-text flow remains fast.

## Validation

This decision works if:

- React Native can create/update templates and settings in SQLite.
- The native Kotlin popup can read enabled templates from the same database without loading React Native.
- Template ordering, enabled/favorite state, and settings persist across app restarts.
- Prompt history can be stored locally without changing storage engines.
- Empty, missing, or corrupt database states fall back safely without crashing the popup.
- No selected text or generated prompt is sent off-device except after explicit user copy/share/handoff.

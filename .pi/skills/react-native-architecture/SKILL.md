---
name: react-native-architecture
description: Use when designing or reviewing React Native architecture, navigation, state, storage, and feature boundaries for the prompt-template app.
---

# React Native Architecture Skill

## Goals

Keep the app simple, local-first, and testable.

## Preferred Layers

- `features/processText` for Android selected-text entry state.
- `features/templates` for prompt template data and UI.
- `features/promptPreview` for generated prompt preview/edit/copy/share.
- `features/history` for local prompt history.
- `shared/storage` for persistence adapters.
- `shared/templateEngine` for `{{selection}}` interpolation.

## Rules

- Business logic should not live directly inside screens.
- Template interpolation must be unit-testable.
- Storage should be abstracted behind small functions.
- Avoid premature backend/API abstractions.
- Avoid large global stores.
- Prefer explicit types.
- Keep native bridge code separate from template logic.

## Validation

For each implementation:

- Check whether product scope stayed Android-first.
- Check whether selected text privacy was preserved.
- Check whether new code is testable without emulator where possible.
- Check whether UI and domain logic are separated.

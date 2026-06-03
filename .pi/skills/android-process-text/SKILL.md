---
name: android-process-text
description: Use when implementing or reviewing Android ACTION_PROCESS_TEXT integration for selected text handoff into the React Native app.
---

# Android Process Text Skill

## Purpose

Help implement and validate Android selected-text integration.

The app should appear in Android's selected-text contextual menu, receive selected text, and open the app with that text available to React Native.

## Constraints

- Do not implement template CRUD as part of this skill.
- Do not depend on undocumented ChatGPT deep links.
- Keep native Android changes isolated.
- Prefer one Android entry activity for process-text handling.
- Pass selected text into React Native navigation/app state cleanly.
- Handle missing or empty selected text gracefully.

## Expected Files To Inspect

- `android/app/src/main/AndroidManifest.xml`
- `android/app/src/main/java/**/MainActivity.*`
- Any custom activity used for process text
- React Native app entry/navigation files
- Package scripts

## Android Facts

Use Android's `ACTION_PROCESS_TEXT` intent action.

Selected text should be read from `Intent.EXTRA_PROCESS_TEXT`.

The intent may also include `Intent.EXTRA_PROCESS_TEXT_READONLY`.

## Validation Checklist

- App entry appears in selected-text menu on Android where supported.
- Selected text is passed into the app.
- Empty selected text does not crash the app.
- Long selected text does not break layout.
- App can return to normal launch behavior when opened from launcher.
- No network request is made automatically.
- No ChatGPT direct automation is required.

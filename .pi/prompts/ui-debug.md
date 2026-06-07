---
description: Run the Android UI debug loop using ADB screenshots, UIAutomator XML, logs, and focused UI patches
---
You are debugging a React Native Android UI running in an emulator.

Goal:
Make the current screen look production-quality, coherent, and Android-friendly. Do not redesign the whole app unless required. Fix visible UI issues iteratively until the screen is clean.

Workflow:
1. Run `./scripts/ai-ui-snapshot.sh .ai/ui/latest`.
2. Inspect `.ai/ui/latest/screen.png` for the current visual state.
3. Inspect `.ai/ui/latest/window.xml` for visible text, bounds, touch targets, missing IDs, and layout hierarchy.
4. Inspect `.ai/ui/latest/logcat.txt` for React Native errors or warnings.
5. Find the relevant React Native screen/components/styles.
6. Identify one concrete visible UI issue.
7. Make a small, focused patch.
8. Add or improve `testID` values for key interactive elements when touching the screen.
9. Run available static checks from package.json only.
10. Reload the Android app if possible; ask me to reload only if blocked.
11. Run `./scripts/ai-ui-snapshot.sh .ai/ui/latest` again.
12. Compare before/after and repeat until no important visible UI issues remain.

Rules:
- Do not make random aesthetic changes.
- Do not over-engineer.
- Do not introduce new UI libraries unless the project already uses them or the existing UI system is clearly insufficient.
- Prefer fixing spacing, layout, typography, and component structure over decorative effects.
- Preserve the app’s product direction: clean, minimal, Android-first, useful, not generic.
- Preserve selected-text privacy.

Output every iteration:
- Issue found
- Likely cause
- Fix made
- Files changed
- Verification result
- Remaining issues

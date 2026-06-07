Run the Android UI debug loop.

Steps:
1. Run `./scripts/ai-ui-snapshot.sh .ai/ui/latest`.
2. Inspect screenshot, XML hierarchy, logs, and relevant source files.
3. Patch one focused UI issue.
4. Run available checks from package.json.
5. Ask the user to reload the app only if you cannot reload it yourself.
6. Run `./scripts/ai-ui-snapshot.sh .ai/ui/latest` again.
7. Compare before/after.
8. Continue until done.

Output every iteration:
- Issue found
- Fix made
- Files changed
- Verification result
- Remaining issues

# Native popup template SQLite contract

The native selected-text popup reads prompt templates directly from the app-local SQLite database, so the popup template table is a shared contract between the React Native writer and the Kotlin reader. We will deepen only the `prompt_templates` contract for now, keep TypeScript and Kotlin constants duplicated but explicitly tested instead of adding codegen, and model native reads as `Available`, `BootstrapFallback`, or `Unavailable` so intentional empty template lists are not confused with unreadable storage.

## Update: shared contract file

`contracts/native-shared.json` now holds the values both runtimes must agree on (placeholder, table and column names, default templates, AI targets). `nativeSharedContract.test.ts` and `NativeSharedContractTest.kt` check each runtime's constants against it, so the "duplicated but explicitly tested" decision above is now cross-checked instead of two sets of literals pinned separately.

Considered and deferred: making the file the single source (TypeScript derives `DEFAULT_PROMPT_TEMPLATES` from it; Kotlin loads it as a bundled asset through a Gradle copy step). It would remove the duplicated literals, but it makes bootstrap depend on asset loading and JSON parsing at runtime and adds a build step, which conflicts with the no-codegen choice above. Revisit if the contract grows past the current constants or a third mirrored copy appears.

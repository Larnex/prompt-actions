# Native popup template SQLite contract

The native selected-text popup reads prompt templates directly from the app-local SQLite database, so the popup template table is a shared contract between the React Native writer and the Kotlin reader. We will deepen only the `prompt_templates` contract for now, keep TypeScript and Kotlin constants duplicated but explicitly tested instead of adding codegen, and model native reads as `Available`, `BootstrapFallback`, or `Unavailable` so intentional empty template lists are not confused with unreadable storage.

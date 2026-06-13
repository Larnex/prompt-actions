# Simplify template model to popup visibility

Prompt templates will drop category and favorite from the shared React Native/native model and SQLite contract, while preserving existing user templates during migration. We chose full model cleanup instead of UI-only hiding because the simplified product model has only one template visibility concept: whether a template is shown in the selected-text popup.

## Considered Options

- Keep `category` and `is_favorite` as inert compatibility fields while removing their UI.
- Remove them from the model/schema now and migrate existing templates without data loss.

## Consequences

Existing templates must keep their title, body, default status, popup visibility, sort order, and timestamps during migration. The native popup contract remains focused on `id`, `title`, `body`, `is_enabled_in_popup`, and `sort_order`. The cleanup may ship as thin vertical slices, removing favorite first and category second, as long as the final shared model has only popup visibility as the template visibility concept.

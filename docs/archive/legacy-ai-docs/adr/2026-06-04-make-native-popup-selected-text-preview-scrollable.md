# ADR: Make Native Popup Selected-Text Preview Scrollable

## Status

Accepted and implemented.

The native popup now uses bounded scrollable previews for both selected text and generated prompts.

## Context

Physical-device validation found that very long selected text is truncated in the native contextual popup preview, even though the full selected text is still used for template rendering and AI handoff. The popup must let users inspect long selections without growing beyond usable screen height or changing the privacy/local-first handoff model.

Project constraints:

- Android-first MVP using a native Kotlin `ProcessTextPopupActivity` for the fast selected-text flow.
- No new dependencies, backend, telemetry, model execution, or React Native UI changes for this task.
- Full original selected text must remain the source for `{{selection}}`, copy/share, and AI handoff content.
- The dialog-style popup must remain lightweight, dismissible, and usable on smaller screens.

## Options Considered

- Keep the current truncated `TextView` preview.
  - Safest layout behavior, but does not solve long-text inspection.

- Increase `maxLines` or the preview length cap.
  - Simple, but can still truncate long selections or make the popup too tall.

- Use a bounded native `ScrollView` around the selected-text `TextView`.
  - Uses standard Android SDK views already present in the Activity.
  - Preserves line breaks and can show the full selected text inside a fixed visual area.
  - Requires careful nested-scroll validation because the popup also has an outer scroll container.

- Redesign the popup with XML layouts or Jetpack Compose.
  - Could improve layout structure, but is too broad for this scoped UI follow-up.

## Decision

Use a bounded native scroll container for the selected-text preview in `ProcessTextPopupActivity`, with the preview displaying the full original selected text. Keep template rendering, generated-prompt content, copy/share, and AI handoff logic sourced from the original selected text and generated prompt, not from the visible preview text.

If nested scrolling causes the selected-text preview to stop scrolling after generated prompt content appears, treat that as a native popup layout bug to fix locally without changing product flow or data handling.

## Consequences

Positive:

- Long selected text can be inspected without expanding the popup unbounded.
- Multiline selections can preserve visible line breaks.
- The native popup remains dependency-free and Kotlin-first.
- Privacy and handoff behavior remain unchanged.

Negative:

- Nested `ScrollView` behavior can be awkward and requires physical-device validation.
- A fixed preview height may need tuning for small screens and font scaling.
- Generated prompt preview may need the same bounded-scroll treatment in a follow-up if long prompts are hard to inspect.

## Validation

This decision works if:

- Normal, multiline, and very long selected text are readable in the popup.
- Very long selected text scrolls inside a bounded preview before and after a template is selected.
- The popup remains dismissible with Back and outside tap where supported.
- Generated prompts still use the full original selected text.
- Copy prompt, More apps/share, and ChatGPT handoff still use the full generated prompt.
- `cd android && ./gradlew :app:assembleDebug` succeeds.
- Manual Android validation documents any remaining nested-scroll or generated-prompt preview gaps.

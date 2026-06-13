# Prompt Actions: Contextual Prompt Templates for Selected Text

## Core Idea

Prompt Actions is an Android-first app that stores reusable prompt templates and makes them available from the text-selection context menu.

When the user selects text in any app, Android shows one contextual option:

```text
Prompt Actions
```

Tapping it opens a lightweight popup/modal with the user’s saved prompt templates. The user picks a template, and the app generates a final prompt by inserting the selected text into the template.

The generated prompt can then be handed off to an AI app such as ChatGPT, Claude, Gemini, or Perplexity.

The goal is to reduce this flow:

```text
Select text
→ Copy
→ Open ChatGPT
→ Paste
→ Write instruction
→ Send
```

To this:

```text
Select text
→ Prompt Actions
→ Simple terms
→ ChatGPT opens with generated prompt
→ Send
```

## Example

User selects this text:

```text
The Byzantine Empire preserved Roman law, Greek scholarship, and Christian theology after the fall of the Western Roman Empire.
```

User taps:

```text
Prompt Actions
```

The popup opens with templates:

```text
Simple terms
Summarize
Critique
Translate
Make study notes
Explain historically
```

User taps:

```text
Simple terms
```

Template body:

```text
Explain the following text in simple terms. Use short sentences and give one example.

{{selection}}
```

Generated prompt:

```text
Explain the following text in simple terms. Use short sentences and give one example.

The Byzantine Empire preserved Roman law, Greek scholarship, and Christian theology after the fall of the Western Roman Empire.
```

Then the app offers:

```text
Send to ChatGPT
Send to Claude
Copy prompt
More apps
```

## Main User Flow

### 1. User selects text

The user selects text in another Android app, for example:

- Chrome
- Gmail
- Telegram
- Reddit
- Google Docs
- PDF reader
- Notes app
- documentation website
- article page

### 2. Android context menu appears

The selected-text context menu includes one app action:

```text
Prompt Actions
```

This action is static. The app does not try to dynamically inject every template as a separate Android menu item.

### 3. User taps “Prompt Actions”

A lightweight modal/popup opens.

This should feel closer to Google Translate’s contextual popup than a full app launch.

The popup receives the selected text silently and shows template options.

### 4. User chooses a prompt template

The popup shows the user’s enabled templates.

Example templates:

```text
Simple terms
Summarize
Translate
Critique
Rewrite clearly
Make flashcards
Explain code
Extract tasks
Draft reply
```

The user taps one.

### 5. App generates the final prompt

The app takes the selected text and inserts it into the template using variables.

MVP variable:

```text
{{selection}}
```

Example template:

```text
Explain this in simple terms:

{{selection}}
```

Generated prompt:

```text
Explain this in simple terms:

[selected text here]
```

### 6. User chooses the handoff target

After generating the prompt, the app shows a small handoff screen:

```text
Send to ChatGPT
Send to Claude
Send to Gemini
Copy prompt
More apps
```

The app should not depend only on the Android system share sheet.

Instead, it should provide its own AI-focused handoff picker, with “More apps” as a fallback.

### 7. App attempts AI handoff

Preferred flow:

```text
Generated prompt
→ Send to ChatGPT
→ ChatGPT opens with prompt prefilled
→ user taps Send
```

Fallback flow:

```text
Generated prompt
→ copied to clipboard
→ ChatGPT opens
→ user pastes manually if needed
```

The app should never auto-click Send.

## Product Shape

The app has two layers.

### Layer 1: Full App

Used for managing templates.

Features:

- create prompt template
- edit prompt template
- delete template
- duplicate template
- enable/disable template in popup
- reorder templates
- favorite templates
- group templates by category
- manage AI handoff targets
- view prompt history
- settings

### Layer 2: Contextual Popup

Used for the fast selected-text workflow.

Features:

- opens from Android selected-text menu
- receives selected text
- shows enabled templates
- supports search/favorites if needed
- generates final prompt
- sends/copies/shares generated prompt

The popup should be fast and minimal. It is not the place for full template management.

## Suggested MVP Scope

### In Scope

- Android only
- one selected-text menu item: “Prompt Actions”
- lightweight popup/modal
- local prompt templates
- editable templates
- `{{selection}}` interpolation
- template ordering
- favorite templates
- generated prompt preview
- AI handoff picker
- copy prompt fallback
- system share fallback
- basic prompt history

### Out of Scope

- iOS support
- cloud sync
- accounts
- public template marketplace
- direct OpenAI API execution
- accessibility-based text injection
- auto-clicking Send
- unlimited dynamic Android context-menu items
- guaranteed ChatGPT private deep-link support

## Recommended MVP Templates

### Reading

```text
Summarize this text into key points:

{{selection}}
```

```text
Explain this in simple terms:

{{selection}}
```

```text
Extract the main idea, important details, and action items:

{{selection}}
```

### Study

```text
Turn this into study notes with questions and answers:

{{selection}}
```

```text
Explain this like I am a beginner. Define difficult terms:

{{selection}}
```

### Thinking

```text
Critically analyze this. Find assumptions, weak points, and counterarguments:

{{selection}}
```

```text
Generate thoughtful questions based on this text:

{{selection}}
```

### Writing

```text
Rewrite this to be clearer, shorter, and more direct:

{{selection}}
```

```text
Draft a concise reply to this message:

{{selection}}
```

### Coding

```text
Explain this code and identify possible issues:

{{selection}}
```

```text
Suggest improvements and possible refactors for this code:

{{selection}}
```

### Translation

```text
Translate this into English and explain any nuance:

{{selection}}
```

## Technical Concept

### Android Entry Point

Use Android selected-text processing to expose one contextual action:

```text
Prompt Actions
```

This action opens a small native Android Activity styled as a dialog.

### Native Popup

The native popup should handle:

- selected text input
- template list display
- template selection
- prompt generation
- handoff to AI app

This part should likely be Kotlin-first for speed and reliability.

### React Native App

React Native should handle:

- full template management UI
- settings
- history
- onboarding
- import/export templates

### Data Storage

Local-first storage.

Possible options:

- MMKV for simple template storage
- SQLite if history/search becomes more complex

### Handoff Logic

The handoff should work in layers:

```text
1. Try direct ACTION_SEND to selected AI app
2. If unavailable, copy prompt and open AI app
3. If unavailable, open Android share sheet
4. If unavailable, copy prompt only
```

## Key Technical Risks

### Risk 1: ChatGPT handoff may not reliably prefill the prompt

Mitigation:

Do not make this the only path. Always support copy and share fallback.

### Risk 2: AI app package names and share behavior can change

Mitigation:

Use direct handoff only as an optimization. Keep the system share sheet and copy action available.

### Risk 3: Popup cold start may feel slow if built fully in React Native

Mitigation:

Build the contextual popup natively in Kotlin. Use React Native for the main management app.

### Risk 4: Android text-selection support differs by app

Mitigation:

Test across Chrome, Gmail, Telegram, Google Docs, PDF readers, and note apps.

## Ideal User Experience

The app should feel like this:

```text
I selected text.
I tapped Prompt Actions.
I picked what I want AI to do.
The final prompt was ready immediately.
I only had to send it.
```

The app should not feel like:

```text
I opened another full app.
I had to copy and paste manually.
I had to search through too many templates.
I had to write the instruction myself anyway.
```

## Portfolio Positioning

Prompt Actions is a mobile utility app that combines:

- Android system integration
- React Native app architecture
- native Kotlin bridge/popup
- local-first storage
- template engine
- AI workflow design
- practical UX around selected text

A good portfolio description:

```text
Prompt Actions is an Android-first React Native app with native Kotlin integration that lets users apply reusable AI prompt templates to selected text from any app. It exposes a single Android text-selection action, opens a lightweight template picker, generates a prompt using local templates, and hands it off to ChatGPT or other AI apps with clipboard/share fallbacks.
```

## First Build Milestone

Build a technical spike before the full app.

### Spike Goal

Prove this flow:

```text
Select text in Chrome
→ tap Prompt Actions
→ native popup opens
→ tap Simple terms
→ generated prompt is created
→ try sending to ChatGPT
→ fallback to copy/share if needed
```

### Spike Acceptance Criteria

- Prompt Actions appears in the Android selected-text menu.
- Selected text is received correctly.
- A dialog-style popup appears.
- The popup shows at least three hardcoded templates.
- Tapping a template generates the correct prompt.
- Generated prompt can be copied.
- Generated prompt can be shared.
- ChatGPT handoff is tested.
- Fallback behavior works when ChatGPT handoff fails.

## Final Product Summary

Prompt Actions is not a chatbot and not a prompt marketplace.

It is a contextual prompt launcher.

It lets the user store prompt templates, apply them to selected text from any app, and quickly send the generated prompt to an AI assistant.

The core value is not storing prompts.

The core value is:

```text
selected text + reusable intent = ready-to-send AI prompt
```

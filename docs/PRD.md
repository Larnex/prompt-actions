# PRD: Contextual Prompt Templates for Android

## Working Name

Prompt Actions

## Summary

Prompt Actions is an Android-first mobile app that lets users turn
selected text from any app into reusable ChatGPT-ready prompts.

When the user selects text on Android, the contextual menu shows a
custom action. Tapping it opens Prompt Actions with the selected text
preloaded. The user chooses a prompt template, previews the generated
prompt, then copies, shares, or opens it in ChatGPT.

## Problem

Android already allows selected text to be sent to ChatGPT, but the
selected text is inserted without instructions. The user still has to
manually write what they want ChatGPT to do.

This creates friction for repeated workflows such as summarizing,
explaining, translating, rewriting, studying, replying, or analyzing
selected text.

## Goal

Make selected text immediately actionable by combining it with reusable
prompt templates.

Core flow:

Selected text → contextual menu action → template picker → generated
prompt → copy/share/open ChatGPT

## Target User

Primary user:

- Android power user
- Uses ChatGPT frequently
- Reads articles, messages, documentation, code, or study material on
  mobile
- Wants faster reusable AI workflows

Initial product is personal-use first. It should still be polished
enough to show as a portfolio project.

## MVP Scope

### In Scope

- Android contextual menu integration
- Receive selected text from other apps
- Template picker screen
- Local default templates
- User-created templates
- Template editing
- Template variable interpolation using `{{selection}}`
- Generated prompt preview
- Copy generated prompt
- Share generated prompt
- Open ChatGPT after copying or sharing
- Local prompt history
- Local-first storage

### Out of Scope

- iOS support
- User accounts
- Cloud sync
- Backend
- Direct ChatGPT automation
- Browser auto-submit
- OpenAI API execution
- Public prompt marketplace
- Dynamic OS-level menu items for every template

## Key User Stories

### 1. Generate a prompt from selected text

As a user, I want to select text in another Android app and send it to
Prompt Actions so that I can quickly generate a structured prompt.

Acceptance criteria:

- User selects text in an app such as Chrome, Telegram, Gmail, or Notes.
- Android contextual menu shows a Prompt Actions entry.
- Tapping the entry opens Prompt Actions.
- The selected text is visible inside the app.

### 2. Choose a template

As a user, I want to choose a reusable template so that I do not have to
manually write instructions every time.

Acceptance criteria:

- User sees a list of templates.
- Templates are grouped by category.
- User can search templates.
- User can mark templates as favorites.
- Tapping a template generates a prompt using the selected text.

### 3. Preview and edit generated prompt

As a user, I want to preview and edit the generated prompt before using
it.

Acceptance criteria:

- Generated prompt is shown before handoff.
- User can manually edit the generated prompt.
- User can copy the prompt.
- User can share the prompt.
- User can open ChatGPT after preparing the prompt.

### 4. Manage templates

As a user, I want to create and edit my own prompt templates.

Acceptance criteria:

- User can create a template.
- User can edit a template.
- User can delete a template.
- User can duplicate a template.
- Template must support `{{selection}}`.
- App warns if a template does not include `{{selection}}`.

### 5. View prompt history

As a user, I want to see recently generated prompts so that I can reuse
or modify them.

Acceptance criteria:

- App saves generated prompts locally.
- User can view recent prompt history.
- User can copy a previous prompt.
- User can delete history entries.
- User can clear all history.

## Default Template Categories

### Reading

- Summarize
- Extract key points
- Explain difficult terms
- Create action items

### Study

- Turn into study notes
- Generate quiz questions
- Explain like I am a beginner
- Create flashcards

### Writing

- Rewrite clearly
- Make more concise
- Improve tone
- Draft reply

### Thinking

- Critique arguments
- Find assumptions
- Generate counterarguments
- Ask better questions

### Coding

- Explain code
- Find bugs
- Suggest refactor
- Create test cases

### Translation

- Translate
- Translate and explain nuance
- Simplify in another language

## Core Screens

### 1. Entry Screen

Shown when the app is opened from Android selected text.

Contains:

- selected text preview
- favorite templates
- all template categories
- search input

### 2. Template Picker

Contains:

- template list
- categories
- favorites
- search

### 3. Prompt Preview

Contains:

- generated prompt
- editable text area
- copy button
- share button
- open ChatGPT button
- save to history behavior

### 4. Templates Screen

Contains:

- all templates
- create template button
- edit
- duplicate
- delete
- favorite toggle

### 5. Template Editor

Fields:

- title
- category
- template body
- favorite toggle

Validation:

- title is required
- template body is required
- warn if `{{selection}}` is missing

### 6. History Screen

Contains:

- generated prompts
- source template name
- created date
- copy action
- delete action

### 7. Settings Screen

Contains:

- default action after generation
- history enabled/disabled
- clear history
- reset default templates

## Data Model

### Template

    type PromptTemplate = {
      id: string;
      title: string;
      category: string;
      body: string;
      isFavorite: boolean;
      isDefault: boolean;
      createdAt: string;
      updatedAt: string;
    };

### Prompt History Item

    type PromptHistoryItem = {
      id: string;
      templateId: string | null;
      templateTitle: string;
      selectedText: string;
      generatedPrompt: string;
      createdAt: string;
    };

## Template Engine

MVP supports one required variable:

    {{selection}}

Example template:

    Explain the selected text clearly. Use simple language, examples, and define difficult terms.

    Selected text:
    {{selection}}

Future variables:

    {{language}}
    {{tone}}
    {{output_format}}
    {{audience}}

## Technical Requirements

### App

- React Native
- TypeScript
- Android-first
- Expo development build or bare React Native
- Local-first storage

### Native Android

- Add Android intent filter for selected text processing
- Receive selected text through Android process-text intent
- Pass selected text to React Native app state/navigation

### Storage

Preferred options:

- MMKV for simple local storage
- SQLite if prompt history/search becomes more complex

### State Management

Preferred options:

- Zustand for small local-first app
- Redux Toolkit only if app complexity grows

## Non-Functional Requirements

- App should open quickly from contextual menu.
- Selected text should never leave the device unless the user
  shares/copies it into another app.
- App should work offline.
- No account required.
- No backend required.
- No API key required for MVP.
- Generated prompts should be editable before handoff.

## MVP Milestones

### Milestone 1: Android Process Text Spike

Goal:

Prove that selected text can be sent from Android contextual menu into
the app.

Done when:

- App appears in selected-text menu.
- Tapping the action opens the app.
- App displays selected text.

### Milestone 2: Template Engine

Goal:

Generate a prompt from selected text and a static template.

Done when:

- App has hardcoded default templates.
- User can select a template.
- App generates prompt using `{{selection}}`.

### Milestone 3: Prompt Preview and Handoff

Goal:

Make generated prompt usable.

Done when:

- User can preview generated prompt.
- User can edit generated prompt.
- User can copy prompt.
- User can share prompt.
- User can open ChatGPT manually.

### Milestone 4: Template Management

Goal:

Allow user-created templates.

Done when:

- User can create, edit, duplicate, delete, and favorite templates.
- Templates persist locally.

### Milestone 5: History and Polish

Goal:

Make the app usable as a daily tool and portfolio project.

Done when:

- Prompt history works.
- Empty states are polished.
- Error states are handled.
- README includes architecture and demo video.
- Manual test checklist is complete.

## Risks

### Risk 1: ChatGPT handoff is unreliable

Mitigation:

Do not depend on direct insertion into ChatGPT. Use copy/share/open
ChatGPT as stable options.

### Risk 2: iOS cannot match Android contextual menu behavior

Mitigation:

Keep MVP Android-only. Explore iOS Share Extension later.

### Risk 3: App becomes just a prompt CRUD app

Mitigation:

Prioritize Android selected-text integration and fast contextual UX.

### Risk 4: Too many templates reduce usability

Mitigation:

Ship with a small curated set of high-quality templates.

## Manual Test Checklist

### Android Selected Text

Test selected-text entry from:

- Chrome
- Gmail
- Telegram
- Google Keep
- Google Docs
- PDF reader
- Reddit app or browser

Expected:

- Prompt Actions appears in contextual menu where Android supports
  process-text actions.
- Selected text is passed correctly.
- App handles long selected text.
- App handles empty or missing selected text gracefully.

### Prompt Generation

Expected:

- Template correctly replaces `{{selection}}`.
- Generated prompt keeps line breaks.
- Long selected text does not break layout.
- Prompt preview remains editable.

### Handoff

Expected:

- Copy places full prompt in clipboard.
- Share sheet receives full prompt.
- Open ChatGPT action does not lose generated prompt.

## Success Criteria

MVP is successful when:

- User can generate a useful ChatGPT-ready prompt from selected text in
  under 10 seconds.
- App works without accounts, backend, or API keys.
- Android contextual menu integration works reliably on Pixel.
- Project is clear enough to present in a job interview.
- README explains the native Android integration and product reasoning.

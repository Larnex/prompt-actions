# PRD: Native Contextual Prompt Popup for Android

## Working Name

Prompt Actions

## Summary

Prompt Actions is an Android-first mobile app that lets users turn selected text from any Android app into reusable AI-ready prompts.

When the user selects text on Android, the text-selection contextual menu shows one static action:

```text
Prompt Actions
```

Tapping it opens a lightweight native Kotlin popup rather than the full React Native app. The popup receives the selected text, shows enabled prompt templates, generates a final prompt using the selected text, and offers an AI-focused handoff picker with copy/share fallbacks.

Core fast flow:

```text
Selected text
→ Prompt Actions
→ native popup template picker
→ generated prompt
→ AI handoff picker / copy / share
```

The full React Native app remains the place for template management, history, settings, onboarding, and future polish.

## Problem

Android already allows selected text to be copied, shared, or sent to some apps, but the selected text is usually passed without reusable instructions. The user still has to open an AI app, paste text, and manually write what they want the AI to do.

This creates friction for repeated workflows such as summarizing, explaining, translating, rewriting, studying, replying, or analyzing selected text.

A full app launch also feels too heavy for this workflow. The product should feel closer to a contextual utility popup, similar in spirit to Google Translate's quick contextual surface.

## Goal

Make selected text immediately actionable by combining it with reusable prompt templates in a fast native contextual popup.

Target flow:

```text
Select text
→ tap Prompt Actions
→ choose Simple terms / Summarize / Translate / etc.
→ choose ChatGPT / Claude / Gemini / Copy / More apps
→ user sends the prompt manually in the target app
```

The app should never auto-submit into an AI app.

## Target User

Primary user:

- Android power user
- Uses ChatGPT, Claude, Gemini, Perplexity, or similar AI tools frequently
- Reads articles, messages, documentation, code, or study material on mobile
- Wants faster reusable AI workflows from selected text

Initial product is personal-use first. It should still be polished enough to show as a portfolio project.

## Product Shape

Prompt Actions has two layers.

### Layer 1: Native Contextual Popup

Used for the fast selected-text workflow.

Features:

- Opens from Android selected-text menu using `ACTION_PROCESS_TEXT`.
- Receives selected text.
- Shows enabled prompt templates.
- Generates final prompt using `{{selection}}` interpolation.
- Shows an AI-focused handoff picker.
- Supports copy prompt fallback.
- Supports Android share fallback.
- Attempts target-specific AI handoff only as an optimization.

The popup should be fast, minimal, and Kotlin-first for reliability and startup speed. It is not the place for full template management.

### Layer 2: Full React Native App

Used for managing templates and app state.

Features:

- Create prompt templates.
- Edit prompt templates.
- Delete templates.
- Duplicate templates.
- Enable/disable templates in the popup.
- Reorder templates.
- Favorite templates.
- Group templates by category.
- Manage AI handoff targets.
- View prompt history.
- Settings.
- Import/export templates if added later.

## MVP Scope

### In Scope

- Android only.
- One selected-text menu item: `Prompt Actions`.
- Native Kotlin dialog-style contextual popup for selected-text flow.
- Receive selected text from Android `ACTION_PROCESS_TEXT`.
- Local prompt templates.
- `{{selection}}` interpolation.
- Template picker in the native popup.
- Generated prompt preview or handoff confirmation in the native popup.
- AI-focused handoff picker with options such as:
  - Send to ChatGPT
  - Send to Claude
  - Send to Gemini
  - Copy prompt
  - More apps
- Copy generated prompt.
- Share generated prompt.
- Open AI apps only as user-mediated handoff.
- Local-first SQLite storage for template persistence, settings, and history.
- Local prompt history.
- React Native full app for template management, history, and settings after the contextual popup spike is proven.

### Out of Scope

- iOS support.
- User accounts.
- Cloud sync.
- Backend.
- Direct OpenAI API execution.
- Public prompt marketplace.
- Dynamic Android OS-level menu items for every template.
- Accessibility-based text injection.
- Browser or AI-app auto-submit.
- Direct ChatGPT automation.
- Reliance on undocumented ChatGPT deep links as a core requirement.
- Sending selected text to third-party services without explicit user action.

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
- Documentation website
- Article page

### 2. Android context menu appears

The Android selected-text menu includes one static action:

```text
Prompt Actions
```

The app does not try to inject every template as a separate Android menu item.

### 3. User taps Prompt Actions

A lightweight native Kotlin popup opens.

The popup receives selected text and shows template options without requiring a full React Native app navigation flow.

### 4. User chooses a prompt template

The popup shows enabled templates, for example:

```text
Simple terms
Summarize
Critique
Translate
Make study notes
Explain code
Draft reply
```

The user taps one template.

### 5. App generates the final prompt

The selected text is inserted into the template using the MVP variable:

```text
{{selection}}
```

Example template:

```text
Explain the following text in simple terms. Use short sentences and give one example.

{{selection}}
```

Example generated prompt:

```text
Explain the following text in simple terms. Use short sentences and give one example.

The Byzantine Empire preserved Roman law, Greek scholarship, and Christian theology after the fall of the Western Roman Empire.
```

### 6. User chooses a handoff target

The native popup shows an AI-focused handoff picker:

```text
Send to ChatGPT
Send to Claude
Send to Gemini
Copy prompt
More apps
```

The product should not depend only on the Android system share sheet. The system share sheet remains a fallback through `More apps`.

### 7. App attempts AI handoff

Preferred flow:

```text
Generated prompt
→ Send to ChatGPT
→ ChatGPT opens with prompt prefilled if supported
→ user taps Send manually
```

Fallback flow:

```text
Generated prompt
→ copied to clipboard
→ target AI app opens if available
→ user pastes manually if needed
```

Additional fallback:

```text
Generated prompt
→ Android share sheet
→ user chooses any app
```

The app should never auto-click Send.

## Key User Stories

### 1. Generate a prompt from selected text

As a user, I want to select text in another Android app and open a lightweight Prompt Actions popup so that I can quickly generate a structured prompt.

Acceptance criteria:

- User selects text in an app such as Chrome, Telegram, Gmail, or Notes.
- Android contextual menu shows one `Prompt Actions` entry.
- Tapping the entry opens a native dialog-style popup.
- The selected text is received correctly.
- Missing or empty selected text does not crash the popup.

### 2. Choose a template in the popup

As a user, I want to choose a reusable template in the contextual popup so that I do not have to manually write instructions every time.

Acceptance criteria:

- User sees a concise list of enabled templates.
- Templates can be grouped, ordered, or favorited when those settings exist.
- Tapping a template generates a prompt using the selected text.
- The generated prompt uses `{{selection}}` interpolation.

### 3. Hand off the generated prompt

As a user, I want to send or copy the generated prompt into an AI app so that I can continue the conversation there.

Acceptance criteria:

- Generated prompt can be copied.
- Generated prompt can be shared.
- User can choose an AI-focused target such as ChatGPT, Claude, or Gemini when available.
- If direct handoff fails or cannot prefill text, the app copies the prompt and opens the target app or falls back to share.
- The user remains in control and manually sends the prompt.

### 4. Manage templates in the full app

As a user, I want to create and edit my own prompt templates.

Acceptance criteria:

- User can create a template.
- User can edit a template.
- User can delete a template.
- User can duplicate a template.
- User can favorite a template.
- User can enable or disable a template for the contextual popup.
- Template must support `{{selection}}`.
- App warns if a template does not include `{{selection}}`.

### 5. View prompt history in the full app

As a user, I want to see recently generated prompts so that I can reuse or modify them.

Acceptance criteria:

- App saves generated prompts locally when history is enabled.
- User can view recent prompt history.
- User can copy a previous prompt.
- User can delete history entries.
- User can clear all history.

## Default Template Categories

### Reading

- Summarize
- Extract key points
- Explain difficult terms
- Explain in simple terms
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

## Core Screens and Surfaces

### 1. Native Contextual Popup

Shown when the app is opened from Android selected text.

Contains:

- selected text receipt handling
- concise template list
- favorite or enabled templates
- optional search if needed
- generated prompt state
- AI-focused handoff picker
- copy prompt action
- More apps/share fallback

### 2. Full App Home / Template Management

Contains:

- all templates
- create template button
- edit
- duplicate
- delete
- favorite toggle
- enable/disable in popup
- reorder if implemented

### 3. Template Editor

Fields:

- title
- category
- template body
- favorite toggle
- enabled-in-popup toggle

Validation:

- title is required
- template body is required
- warn if `{{selection}}` is missing

### 4. History Screen

Contains:

- generated prompts
- source template name
- created date
- copy action
- delete action

### 5. Settings Screen

Contains:

- default handoff behavior
- enabled AI targets
- history enabled/disabled
- clear history
- reset default templates

## Data Model

### Template

```ts
type PromptTemplate = {
  id: string;
  title: string;
  category: string;
  body: string;
  isFavorite: boolean;
  isDefault: boolean;
  isEnabledInPopup: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};
```

### Prompt History Item

```ts
type PromptHistoryItem = {
  id: string;
  templateId: string | null;
  templateTitle: string;
  selectedText: string;
  generatedPrompt: string;
  handoffTarget: string | null;
  createdAt: string;
};
```

### AI Handoff Target

```ts
type AiHandoffTarget = {
  id: string;
  label: string;
  packageName: string | null;
  isEnabled: boolean;
  fallbackBehavior: 'copy-open-app' | 'share' | 'copy-only';
};
```

## Template Engine

MVP supports one required variable:

```text
{{selection}}
```

Example template:

```text
Explain the selected text clearly. Use simple language, examples, and define difficult terms.

Selected text:
{{selection}}
```

Future variables:

```text
{{language}}
{{tone}}
{{output_format}}
{{audience}}
```

The template engine should be deterministic, local-only, and testable without Android runtime.

## Technical Requirements

### App

- React Native.
- TypeScript.
- Android-first.
- Expo development build or bare/native-compatible React Native setup.
- Full app handles template management, settings, and history.
- Expo Go is not sufficient for validating the Android contextual popup.

### Native Android

- Add Android intent filter for selected-text processing.
- Use `ACTION_PROCESS_TEXT` with `text/plain`.
- Read selected text from `Intent.EXTRA_PROCESS_TEXT`.
- Capture `Intent.EXTRA_PROCESS_TEXT_READONLY` as metadata when useful.
- Open a native Kotlin dialog-style popup for the contextual workflow.
- Keep native popup logic isolated from full React Native management UI.
- Do not rely on undocumented AI app deep links as the only handoff path.

### Storage

Local-first storage.

Current implementation direction: SQLite.

SQLite is used because templates, ordering, popup-enabled state, AI target settings, and local history need a structured local store that both the native Kotlin popup and React Native full app can access.

Storage must support both:

- native popup reads for fast contextual workflow
- React Native full app reads/writes for management UI

### State Management

Preferred options:

- Simple local state for the native popup spike.
- Zustand or small explicit stores for the React Native full app if needed.
- Redux Toolkit only if app complexity grows.

## Handoff Logic

Handoff should work in layers:

```text
1. Try direct ACTION_SEND to the selected AI app if available.
2. If unavailable or unreliable, copy prompt and open the target AI app.
3. If unavailable, open Android share sheet through More apps.
4. If unavailable, copy prompt only.
```

The app must never auto-submit the prompt.

## Non-Functional Requirements

- Native popup should open quickly from the contextual menu.
- Selected text should never leave the device unless the user explicitly copies, shares, or hands it off into another app.
- App should work offline.
- No account required.
- No backend required.
- No API key required for MVP.
- Generated prompts should be inspectable or recoverable before handoff where feasible.
- Long selected text should not break the popup or full app layout.

## MVP Milestones

### Milestone 1: Android Process Text Spike

Goal:

Prove that selected text can be sent from Android contextual menu into Prompt Actions.

Done when:

- App appears in selected-text menu.
- Tapping the action opens Prompt Actions.
- Selected text is received.
- Empty/missing text is safe.

### Milestone 2: Native Contextual Popup Spike

Goal:

Replace the full-app selected-text flow with a lightweight native Kotlin popup for the contextual workflow.

Done when:

- Tapping `Prompt Actions` opens a dialog-style native popup.
- Popup receives selected text.
- Popup shows at least three hardcoded templates.
- Tapping a template generates the correct prompt.
- Generated prompt can be copied.
- Generated prompt can be shared.
- No selected text is sent anywhere without explicit user action.

### Milestone 3: AI-Focused Handoff Picker

Goal:

Make generated prompts easy to hand off to AI apps without direct automation.

Done when:

- Popup shows AI-focused handoff options.
- ChatGPT handoff is attempted when available.
- Claude/Gemini/More apps can be represented as targets or fallbacks.
- Copy fallback works.
- Share fallback works.
- Failure cases do not crash and do not lose the generated prompt.

### Milestone 4: Template Management

Goal:

Allow user-created templates in the full app.

Done when:

- User can create, edit, duplicate, delete, and favorite templates.
- User can enable/disable templates for the popup.
- Templates persist locally.
- Template body validation warns when `{{selection}}` is missing.
- Native popup can read the enabled local templates.

### Milestone 5: History and Settings

Goal:

Make the app usable as a daily tool.

Done when:

- Prompt history works locally.
- User can copy/delete history items.
- User can clear history.
- User can configure enabled handoff targets.
- User can reset default templates.

### Milestone 6: Portfolio Documentation and Release Readiness

Goal:

Make the project understandable and demonstrable.

Done when:

- README explains product flow, architecture, local-first privacy stance, and Android native integration.
- Manual test checklist is complete and includes results.
- Known limitations are documented.
- Demo instructions or demo video notes are included.

## Risks

### Risk 1: ChatGPT handoff may not reliably prefill the prompt

Mitigation:

Do not make this the only path. Always support copy and share fallback.

### Risk 2: AI app package names and share behavior can change

Mitigation:

Use direct handoff only as an optimization. Keep the system share sheet and copy action available.

### Risk 3: Popup cold start may feel slow if built fully in React Native

Mitigation:

Build the contextual selected-text workflow natively in Kotlin. Use React Native for the main management app.

### Risk 4: Android text-selection support differs by app

Mitigation:

Test across Chrome, Gmail, Telegram, Google Docs, PDF readers, and note apps.

### Risk 5: Native and React Native template data can diverge

Mitigation:

Use shared SQLite storage that both native Kotlin and React Native can access, with hardcoded native templates only as a safe fallback when shared storage is missing, unreadable, or empty.

### Risk 6: App becomes just a prompt CRUD app

Mitigation:

Prioritize Android selected-text integration, native contextual popup speed, and AI handoff UX before broad template management.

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

- Prompt Actions appears in contextual menu where Android supports process-text actions.
- Tapping Prompt Actions opens the native contextual popup.
- Selected text is received correctly.
- App handles long selected text.
- App handles empty or missing selected text gracefully.

### Native Popup

Expected:

- Popup appears quickly.
- Popup displays enabled templates.
- Tapping a template generates a prompt.
- Long selected text and generated prompt do not break the UI.
- Popup can be dismissed safely.

### Prompt Generation

Expected:

- Template correctly replaces `{{selection}}`.
- Generated prompt keeps line breaks.
- Empty selected text does not crash.

### Handoff

Expected:

- Copy places full prompt in clipboard.
- Share sheet receives full prompt.
- AI-focused handoff option opens the selected target when possible.
- If target handoff cannot prefill text, prompt is copied and user can paste manually.
- The app never auto-submits the prompt.

## Success Criteria

MVP is successful when:

- User can generate a useful AI-ready prompt from selected text in under 10 seconds.
- The selected-text workflow uses a native contextual popup rather than feeling like a full app launch.
- App works without accounts, backend, API keys, or cloud sync.
- Android contextual menu integration works reliably on a Pixel or representative Android emulator/device.
- Copy/share/AI handoff fallbacks are reliable enough for daily use.
- Project is clear enough to present in a job interview.
- README explains the native Android integration, product reasoning, and known handoff limitations.

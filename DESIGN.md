---
name: Prompt Actions Home
source_of_truth: src/features/templates/TemplatesScreen.tsx and src/features/templates/TemplateManagementList.tsx
colors:
  background: '#3f413b'
  gradient-start: '#4a4441'
  gradient-end: '#3a423a'
  glass-panel: 'rgba(49, 48, 48, 0.42)'
  glass-card: 'rgba(252, 249, 248, 0.06)'
  glass-input: 'rgba(255, 255, 255, 0.08)'
  glass-border: 'rgba(255, 255, 255, 0.11)'
  glass-border-subtle: 'rgba(255, 255, 255, 0.05)'
  text: '#fcf9f8'
  text-muted: '#c8c6c2'
  text-subtle: '#94928f'
  primary: '#d17d56'
  primary-soft: '#ffb595'
  on-primary: '#4f1b00'
  success: '#166534'
  danger: '#b91c1c'
  danger-border: '#fecaca'
  danger-surface: '#fef2f2'
typography:
  display:
    fontSize: 46px
    fontWeight: '900'
    lineHeight: 54px
    letterSpacing: -1.1px
  card-title:
    fontSize: 27px
    fontWeight: '800'
    lineHeight: 34px
    letterSpacing: -0.2px
  body-md:
    fontSize: 16px
    lineHeight: 24px
  body-sm:
    fontSize: 14px
    lineHeight: 20px
  label-caps:
    fontSize: 12px
    fontWeight: '700'
    letterSpacing: 0.4px
    textTransform: uppercase
  menu-title:
    fontSize: 14px
    fontWeight: '800'
  panel-title:
    fontSize: 16px
    fontWeight: '800'
rounded:
  sm: 10px
  md: 14px
  lg: 20px
  fab: 18px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  xxl: 24px
  screen-padding: 20px
  screen-bottom-padding: 36px
  list-bottom-padding: 92px
controls:
  overflow-menu-button: 42px
  search-height: 56px
  fab-size: 64px
  template-row-min-height: 116px
---

## Brand & Style

Prompt Actions uses a dark, glassy workspace style. The main template screen is the visual source of truth: a clay-to-sage charcoal gradient, translucent panels, large editorial heading, compact template rows, and a warm clay floating action button.

The mood is focused and tactile rather than bright or technical. Surfaces should feel layered over the gradient through transparency, borders, and soft shadows.

## Colors

The screen sits on a muted dark background with a diagonal gradient from warm charcoal clay (`#4a4441`) to deep sage charcoal (`#3a423a`).

Primary action color is clay (`#d17d56`). It is used for the floating add button and high-intent actions. The add icon uses dark clay text (`#4f1b00`) rather than white.

Text is warm off-white (`#fcf9f8`) with muted neutral tiers:

- Primary text: `#fcf9f8`
- Muted text: `#c8c6c2`
- Subtle text: `#94928f`

Panels and rows use translucent glass fills:

- Top app bar / menu: `rgba(49, 48, 48, 0.42)`
- Cards / confirmations: `rgba(252, 249, 248, 0.06)`
- Inputs: `rgba(255, 255, 255, 0.08)`
- Borders: `rgba(255, 255, 255, 0.11)`

## Typography

The main screen currently relies on platform fonts and explicit sizes/weights rather than custom font families.

- Main heading: 46px / 54px, weight 900, tight negative tracking.
- Template row title: 27px / 34px, weight 800.
- Body copy and previews: 16px / 24px.
- Supporting labels: 12px, weight 700, uppercase with 0.4px tracking.
- Menu and panel titles: bold 14–16px text.

Use heavy weights intentionally. The current home screen is more assertive than a light editorial spec.

## Layout & Spacing

The spacing scale is 4/8/12/16/20/24px. The main scroll content uses 20px screen padding with safe-area top inset added, and 36px base bottom padding with safe-area bottom inset added.

Main screen rhythm:

- Root stack gap: 24px.
- Top app bar padding: 8px.
- Hero internal gap: 8px.
- Template list row gap: 12px.
- Template row internal gap: 12px.
- Template row padding: 20px.
- Search input left/right padding: 20px.
- Floating action button is fixed to the screen bottom-right, offset by the bottom safe area, with 92px reserved list bottom space so content does not sit under it.

## Shapes

Shapes are rounded but not fully organic:

- Small menu item radius: 10px.
- Standard cards, rows, search shell, confirmation panels: 14px.
- Top app bar: 20px.
- Floating action button: 18px.
- Icon buttons and toggles: pill radius.

## Components

### Overflow Menu Button

The home screen does not use a top app bar. A single 42px circular overflow menu button sits independently at the top-right when template management actions are needed. It uses translucent charcoal glass, a subtle white border, pill radius, and muted icon color.

### Hero

Large display heading followed by muted helper text and uppercase summary metadata.

### Search

A 56px-tall translucent input shell with leading search icon, 14px radius, 20px side padding, and off-white input text.

### Template Rows

Rows are translucent cards with a subtle white border, 14px radius, 20px padding, minimum height of 116px, and a soft dark shadow. Title uses the large 27px row-title style; preview uses 16px body text.

### Popup Toggle

A 42px pill/circle icon button. Enabled state adds a soft clay tint: `rgba(255, 181, 149, 0.14)`. Enabled icon color is `#ffb595`; disabled icon color is `#94928f`.

### Floating Action Button

A fixed 64x64 clay square button with 18px radius, screen bottom-right placement, bottom safe-area offset, dark clay icon, and clay-colored shadow. It stays visible while the template list scrolls.

### Status and Error States

Success status text uses `#166534`; failure status text uses `#b91c1c`. Storage error panels use a light danger surface (`#fef2f2`) with danger border (`#fecaca`).

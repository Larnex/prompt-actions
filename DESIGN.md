---
name: Prompt Actions Home
source_of_truth: src/features/templates/TemplatesScreen.tsx and src/features/templates/TemplateManagementList.tsx
colors:
  background: '#3f413b'
  gradient-start: '#4a4441'
  gradient-end: '#3a423a'
  glass-panel: 'rgba(49, 48, 48, 0.4)'
  glass-card: 'rgba(49, 48, 48, 0.3)'
  glass-input: 'rgba(49, 48, 48, 0.4)'
  glass-border: 'rgba(135, 115, 107, 0.1)'
  glass-border-subtle: 'rgba(255, 255, 255, 0.05)'
  text: '#fcf9f8'
  text-muted: '#e5e2de'
  text-subtle: '#94928f'
  primary: '#d17d56'
  primary-soft: '#ffb595'
  primary-soft-wash: 'rgba(255, 181, 149, 0.14)'
  on-primary: '#4f1b00'
  success: '#9ad6a8'
  danger: '#ff9d94'
  danger-border: 'rgba(255, 157, 148, 0.32)'
  danger-surface: 'rgba(185, 28, 28, 0.2)'
typography:
  display:
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.96px
  card-title:
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: 0px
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
  md: 16px
  lg: 20px
  fab: 16px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  xxl: 24px
  screen-padding: 24px
  screen-bottom-padding: 36px
  list-bottom-padding: 96px
controls:
  overflow-menu-button: 42px
  search-height: 64px
  fab-size: 64px
  template-row-min-height: 124px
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

- Top app bar / menu: `rgba(49, 48, 48, 0.4)`
- Cards / confirmations: `rgba(49, 48, 48, 0.3)`
- Inputs: `rgba(49, 48, 48, 0.4)`
- Borders: `rgba(135, 115, 107, 0.1)`

## Typography

The main screen currently relies on platform fonts and explicit sizes/weights rather than custom font families.

- Main heading: 48px / 56px, weight 700, tight negative tracking.
- Template row title: 28px / 36px, weight 600.
- Body copy and previews: 16px / 24px.
- Supporting labels: 12px, weight 700, uppercase with 0.4px tracking.
- Menu and panel titles: bold 14–16px text.

Use lighter editorial weights on the home screen to mirror the HTML prototype; keep heavier weights for utility labels, menus, and confirmations.

## Layout & Spacing

The spacing scale is 4/8/12/16/20/24px. The main scroll content uses 24px screen padding with safe-area top inset added, and 36px base bottom padding with safe-area bottom inset added.

Main screen rhythm:

- Root stack gap: 24px.
- Top app bar padding: 8px.
- Hero top offset: 32px.
- Hero internal gap: 8px.
- Template list row gap: 16px.
- Template row internal gap: 12px.
- Template row padding: 20px.
- Search input left/right padding: 20px.
- Floating action button is fixed to the screen bottom-right, offset by the bottom safe area, with 92px reserved list bottom space so content does not sit under it.

## Shapes

Shapes are rounded but not fully organic:

- Small menu item radius: 10px.
- Standard cards, rows, search shell, confirmation panels: 16px.
- Top app bar: 20px.
- Floating action button: 16px.
- Icon buttons and toggles: pill radius.

## Components

### Overflow Menu Button

The home screen does not use a top app bar. A single 42px circular overflow menu button sits independently at the top-right when template management actions are needed. It uses translucent charcoal glass, a subtle white border, pill radius, and muted icon color.

### Hero

Large display heading followed by muted helper text and uppercase summary metadata.

### Search

A 64px-tall translucent input shell with leading search icon, 16px radius, 16–24px side padding, and off-white input text.

### Template Rows

Rows are translucent cards with a subtle outline-tinted border, 16px radius, 20px padding, minimum height of 124px, and a soft dark shadow. Title uses the large 28px row-title style; preview uses 16px body text.

### Popup Toggle

A 42px pill/circle icon button. Enabled state adds a soft clay tint: `rgba(255, 181, 149, 0.14)`. Enabled icon color is `#ffb595`; disabled icon color is `#94928f`.

### Floating Action Button

A fixed 64x64 clay square button with 16px radius, screen bottom-right placement, bottom safe-area offset, dark clay icon, and clay-colored shadow. It stays visible while the template list scrolls.

### Status and Error States

Status colours are tuned for the dark surface: success text `#9ad6a8`, danger text `#ff9d94`, warning text `#f0cf8a`. Error and warning panels use translucent tinted fills (`rgba(185, 28, 28, 0.2)` danger, `rgba(240, 207, 138, 0.1)` warning) with matching translucent borders, so they sit on the gradient like other glass panels instead of reading as light-mode patches.

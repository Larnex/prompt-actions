export const colors = {
  background: '#3f413b',
  gradientStart: '#4a4441',
  gradientEnd: '#3a423a',
  glassPanel: 'rgba(49, 48, 48, 0.4)',
  glassCard: 'rgba(49, 48, 48, 0.3)',
  glassInput: 'rgba(49, 48, 48, 0.4)',
  glassBorder: 'rgba(135, 115, 107, 0.1)',
  glassBorderSubtle: 'rgba(255, 255, 255, 0.05)',
  text: '#fcf9f8',
  textMuted: '#e5e2de',
  textSubtle: '#94928f',
  primary: '#d17d56',
  primarySoft: '#ffb595',
  primarySoftWash: 'rgba(255, 181, 149, 0.14)',
  onPrimary: '#4f1b00',
  success: '#9ad6a8',
  danger: '#ff9d94',
  dangerBorder: 'rgba(255, 157, 148, 0.32)',
  dangerSurface: 'rgba(185, 28, 28, 0.2)',
  warningText: '#f0cf8a',
  warningBorder: 'rgba(240, 207, 138, 0.3)',
  warningSurface: 'rgba(240, 207, 138, 0.1)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  screenPadding: 24,
  screenBottomPadding: 36,
  listBottomPadding: 96,
} as const;

export const opacity = {
  disabled: 0.55,
  pressed: 0.78,
} as const;

export const scale = {
  pressed: 0.99,
} as const;

export const shadows = {
  menu: {
    color: '#000000',
    offset: { height: 10, width: 0 },
    opacity: 0.24,
    radius: 24,
  },
  templateRow: {
    color: '#000000',
    offset: { height: 4, width: 0 },
    opacity: 0.1,
    radius: 30,
  },
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 20,
  fab: 16,
  pill: 999,
} as const;

export const typography = {
  display: 48,
  displayLineHeight: 56,
  cardTitle: 28,
  cardTitleLineHeight: 36,
  bodyMd: 16,
  bodyMdLineHeight: 24,
  bodySm: 14,
  bodySmLineHeight: 20,
  labelCaps: 12,
  menuTitle: 14,
  panelTitle: 16,
} as const;

export const controls = {
  overflowMenuButton: 42,
  searchHeight: 64,
  fabSize: 64,
  iconMd: 24,
  iconLg: 32,
  templateRowMinHeight: 124,
} as const;

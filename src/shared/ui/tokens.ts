export const colors = {
  background: '#3f413b',
  gradientStart: '#4a4441',
  gradientEnd: '#3a423a',
  glassPanel: 'rgba(49, 48, 48, 0.42)',
  glassCard: 'rgba(252, 249, 248, 0.06)',
  glassInput: 'rgba(255, 255, 255, 0.08)',
  glassBorder: 'rgba(255, 255, 255, 0.11)',
  glassBorderSubtle: 'rgba(255, 255, 255, 0.05)',
  text: '#fcf9f8',
  textMuted: '#c8c6c2',
  textSubtle: '#94928f',
  primary: '#d17d56',
  primarySoft: '#ffb595',
  onPrimary: '#4f1b00',
  success: '#166534',
  danger: '#b91c1c',
  dangerBorder: '#fecaca',
  dangerSurface: '#fef2f2',
  warningText: '#92400e',
  warningBorder: '#fde68a',
  warningSurface: '#fffbeb',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  screenPadding: 20,
  screenBottomPadding: 36,
  listBottomPadding: 92,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 20,
  fab: 18,
  pill: 999,
} as const;

export const typography = {
  display: 46,
  displayLineHeight: 54,
  cardTitle: 27,
  cardTitleLineHeight: 34,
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
  searchHeight: 56,
  fabSize: 64,
  templateRowMinHeight: 116,
} as const;

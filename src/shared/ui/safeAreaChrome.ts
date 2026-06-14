import type { EdgeInsets } from 'react-native-safe-area-context';

import { colors } from './tokens';

const TAB_BAR_BASE_HEIGHT = 68;
const TAB_BAR_BASE_PADDING_BOTTOM = 10;
const TAB_BAR_PADDING_TOP = 8;
const TAB_CONTENT_BASE_PADDING = 20;
const TAB_CONTENT_BASE_PADDING_BOTTOM = 36;

export function getManagementKeyboardAvoidingBehavior(os: string): 'height' | 'position' | 'padding' | undefined {
  return os === 'ios' ? 'padding' : undefined;
}

export function getManagementTabBarStyle(insets: Pick<EdgeInsets, 'bottom'>) {
  return {
    backgroundColor: colors.glassPanel,
    borderTopColor: colors.glassBorder,
    height: TAB_BAR_BASE_HEIGHT + insets.bottom,
    paddingBottom: TAB_BAR_BASE_PADDING_BOTTOM + insets.bottom,
    paddingTop: TAB_BAR_PADDING_TOP,
  };
}

export function getManagementTabContentStyle(insets: Pick<EdgeInsets, 'bottom' | 'top'>) {
  return {
    flexGrow: 1,
    gap: 16,
    justifyContent: 'flex-start' as const,
    padding: TAB_CONTENT_BASE_PADDING,
    paddingBottom: TAB_CONTENT_BASE_PADDING_BOTTOM + insets.bottom,
    paddingTop: TAB_CONTENT_BASE_PADDING + insets.top,
  };
}

import { describe, expect, it } from 'vitest';

import { colors } from './tokens';
import {
  getManagementKeyboardAvoidingBehavior,
  getManagementTabBarStyle,
  getManagementTabContentStyle,
} from './safeAreaChrome';

describe('management app safe-area chrome', () => {
  it('starts screen content below the status-bar safe area', () => {
    expect(getManagementTabContentStyle({ bottom: 0, top: 24 })).toMatchObject({
      paddingTop: 48,
    });
  });

  it('does not resize the Android navigation shell when the keyboard opens', () => {
    expect(getManagementKeyboardAvoidingBehavior('android')).toBeUndefined();
  });

  it('keeps iOS keyboard avoidance explicit', () => {
    expect(getManagementKeyboardAvoidingBehavior('ios')).toBe('padding');
  });

  it('extends the bottom tab background and padding through the bottom inset', () => {
    expect(getManagementTabBarStyle({ bottom: 32 })).toMatchObject({
      backgroundColor: colors.glassPanel,
      height: 100,
      paddingBottom: 42,
    });
  });

  it('keeps extra scroll padding above the bottom inset', () => {
    expect(getManagementTabContentStyle({ bottom: 32, top: 0 })).toMatchObject({
      paddingBottom: 68,
    });
  });
});

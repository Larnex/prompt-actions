import { describe, expect, it } from 'vitest';

import { getAiTargetStatusLabel, getSettingsSummary } from './settingsDisplay';
import type { AiHandoffTargetSetting } from '../storage';

const baseTarget: AiHandoffTargetSetting = {
  id: 'chatgpt',
  label: 'ChatGPT',
  packageName: 'com.openai.chatgpt',
  fallbackBehavior: 'copy-open-app',
  isEnabled: true,
  sortOrder: 10,
  updatedAt: '2026-06-04T00:00:00.000Z',
};

describe('getSettingsSummary', () => {
  it('summarizes history and plural enabled target counts', () => {
    expect(getSettingsSummary(true, [baseTarget, { ...baseTarget, id: 'claude', label: 'Claude' }])).toBe(
      'History saving on · 2 AI targets enabled.',
    );
  });

  it('summarizes disabled history and singular target count', () => {
    expect(getSettingsSummary(false, [baseTarget, { ...baseTarget, id: 'gemini', label: 'Gemini', isEnabled: false }])).toBe(
      'History saving off · 1 AI target enabled.',
    );
  });
});

describe('getAiTargetStatusLabel', () => {
  it('returns enabled or disabled labels', () => {
    expect(getAiTargetStatusLabel(baseTarget)).toBe('Enabled');
    expect(getAiTargetStatusLabel({ ...baseTarget, isEnabled: false })).toBe('Disabled');
  });
});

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
  it('summarizes plural enabled target counts without obsolete history setting copy', () => {
    expect(getSettingsSummary([baseTarget, { ...baseTarget, id: 'claude', label: 'Claude' }])).toBe(
      '2 AI targets enabled.',
    );
  });

  it('summarizes singular target counts', () => {
    expect(getSettingsSummary([baseTarget, { ...baseTarget, id: 'gemini', label: 'Gemini', isEnabled: false }])).toBe(
      '1 AI target enabled.',
    );
  });
});

describe('getAiTargetStatusLabel', () => {
  it('returns enabled or disabled labels', () => {
    expect(getAiTargetStatusLabel(baseTarget)).toBe('Enabled');
    expect(getAiTargetStatusLabel({ ...baseTarget, isEnabled: false })).toBe('Disabled');
  });
});

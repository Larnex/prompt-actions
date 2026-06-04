import { describe, expect, it } from 'vitest';

import {
  aiHandoffTargetSettingFromRow,
  aiHandoffTargetSettingToRow,
  booleanToSettingsValue,
  settingsValueToBoolean,
  type AiHandoffTargetSetting,
} from './settingsStorageTypes';

const target: AiHandoffTargetSetting = {
  id: 'chatgpt',
  label: 'ChatGPT',
  packageName: 'com.openai.chatgpt',
  fallbackBehavior: 'copy-open-app',
  isEnabled: true,
  sortOrder: 10,
  updatedAt: '2026-06-04T00:00:00.000Z',
};

describe('settings boolean values', () => {
  it('converts booleans to setting string values', () => {
    expect(booleanToSettingsValue(true)).toBe('true');
    expect(booleanToSettingsValue(false)).toBe('false');
  });

  it('parses setting values with fallback for unknown values', () => {
    expect(settingsValueToBoolean('true', false)).toBe(true);
    expect(settingsValueToBoolean('false', true)).toBe(false);
    expect(settingsValueToBoolean('unexpected', true)).toBe(true);
  });
});

describe('ai handoff target row conversion', () => {
  it('converts target settings to SQLite rows and back', () => {
    const row = aiHandoffTargetSettingToRow(target);

    expect(row).toEqual({
      id: 'chatgpt',
      label: 'ChatGPT',
      package_name: 'com.openai.chatgpt',
      fallback_behavior: 'copy-open-app',
      is_enabled: 1,
      sort_order: 10,
      updated_at: '2026-06-04T00:00:00.000Z',
    });
    expect(aiHandoffTargetSettingFromRow(row)).toEqual(target);
  });

  it('normalizes unknown row values to safe defaults', () => {
    expect(
      aiHandoffTargetSettingFromRow({
        id: 'unknown',
        label: 'Unknown',
        package_name: null,
        fallback_behavior: 'bad-value',
        is_enabled: 0,
        sort_order: 99,
        updated_at: '2026-06-04T00:00:00.000Z',
      }),
    ).toEqual({
      id: 'chatgpt',
      label: 'Unknown',
      packageName: null,
      fallbackBehavior: 'copy-open-app',
      isEnabled: false,
      sortOrder: 99,
      updatedAt: '2026-06-04T00:00:00.000Z',
    });
  });
});

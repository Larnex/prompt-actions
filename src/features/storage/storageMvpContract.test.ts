import { describe, expect, it, vi } from 'vitest';

import * as storage from './index';

vi.mock('expo-sqlite', () => ({
  openDatabaseAsync: vi.fn(),
}));

const removedHistoryExports = [
  'initializeHistoryStorage',
  'getPromptHistoryItems',
  'insertPromptHistoryItem',
  'deletePromptHistoryItem',
  'clearPromptHistory',
  'PROMPT_HISTORY_TABLE_NAME',
] as const;

describe('MVP storage contract', () => {
  it('does not expose saved prompt history APIs', () => {
    for (const removedExport of removedHistoryExports) {
      expect(removedExport in storage).toBe(false);
    }
  });

  it('exposes local AI handoff target visibility settings in the MVP contract', () => {
    expect('getAppSettings' in storage).toBe(true);
    expect('initializeSettingsStorage' in storage).toBe(true);
    expect('setAiHandoffTargetEnabled' in storage).toBe(true);
    expect('DEFAULT_AI_HANDOFF_TARGET_SETTINGS' in storage).toBe(true);
    expect(storage.DEFAULT_AI_HANDOFF_TARGET_SETTINGS.map((target) => target.id)).toEqual([
      'chatgpt',
      'claude',
      'gemini',
    ]);
  });
});

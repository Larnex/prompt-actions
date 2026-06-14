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

const removedAiTargetSettingsExports = [
  'setAiHandoffTargetEnabled',
] as const;

describe('MVP storage contract', () => {
  it('does not expose saved prompt history APIs', () => {
    for (const removedExport of removedHistoryExports) {
      expect(removedExport in storage).toBe(false);
    }
  });

  it('does not expose per-target AI handoff enablement actions in the MVP contract', () => {
    for (const removedExport of removedAiTargetSettingsExports) {
      expect(removedExport in storage).toBe(false);
    }
  });
});

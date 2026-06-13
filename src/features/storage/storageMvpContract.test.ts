import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-sqlite', () => ({
  openDatabaseAsync: vi.fn(),
}));

import * as storage from './index';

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
});

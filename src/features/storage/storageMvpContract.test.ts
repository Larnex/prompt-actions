import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-sqlite', () => ({
  openDatabaseAsync: vi.fn(),
}));

import * as storage from './index';

describe('MVP storage contract', () => {
  it('does not expose saved prompt history APIs', () => {
    expect('initializeHistoryStorage' in storage).toBe(false);
    expect('getPromptHistoryItems' in storage).toBe(false);
    expect('insertPromptHistoryItem' in storage).toBe(false);
    expect('deletePromptHistoryItem' in storage).toBe(false);
    expect('clearPromptHistory' in storage).toBe(false);
    expect('PROMPT_HISTORY_TABLE_NAME' in storage).toBe(false);
  });
});

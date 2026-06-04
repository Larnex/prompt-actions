import { describe, expect, it } from 'vitest';

import {
  formatHistoryCreatedAt,
  getHistoryPromptPreview,
  getHistorySummary,
} from './historyDisplay';
import type { PromptHistoryItem } from '../storage';

const baseHistoryItem: PromptHistoryItem = {
  id: 'history-1',
  templateId: null,
  templateTitle: 'Summarize',
  selectedText: 'Selected text',
  generatedPrompt: 'Generated prompt',
  handoffTarget: null,
  createdAt: '2026-06-04T10:00:00.000Z',
};

describe('getHistoryPromptPreview', () => {
  it('trims surrounding whitespace without changing short prompt text', () => {
    expect(getHistoryPromptPreview('  A saved prompt.  ')).toBe('A saved prompt.');
  });

  it('bounds long prompt text with an ellipsis', () => {
    expect(getHistoryPromptPreview('abcdefghij', 6)).toBe('abcde…');
  });
});

describe('formatHistoryCreatedAt', () => {
  it('falls back to the original value for invalid dates', () => {
    expect(formatHistoryCreatedAt('not-a-date')).toBe('not-a-date');
  });
});

describe('getHistorySummary', () => {
  it('summarizes empty, singular, and plural history counts', () => {
    expect(getHistorySummary([])).toBe('No saved prompts yet.');
    expect(getHistorySummary([baseHistoryItem])).toBe('1 saved prompt.');
    expect(getHistorySummary([baseHistoryItem, { ...baseHistoryItem, id: 'history-2' }])).toBe('2 saved prompts.');
  });
});

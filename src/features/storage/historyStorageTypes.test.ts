import { describe, expect, it } from 'vitest';

import {
  promptHistoryItemFromRow,
  promptHistoryItemToRow,
  type PromptHistoryItem,
  type PromptHistoryRow,
} from './historyStorageTypes';

describe('history storage mapping', () => {
  it('maps prompt history items to SQLite rows', () => {
    const item: PromptHistoryItem = {
      id: 'history-1',
      templateId: 'template-1',
      templateTitle: 'Summarize',
      selectedText: 'Selected local text',
      generatedPrompt: 'Summarize this:\nSelected local text',
      handoffTarget: 'copy',
      createdAt: '2026-06-04T00:00:00.000Z',
    };

    expect(promptHistoryItemToRow(item)).toEqual({
      id: 'history-1',
      template_id: 'template-1',
      template_title: 'Summarize',
      selected_text: 'Selected local text',
      generated_prompt: 'Summarize this:\nSelected local text',
      handoff_target: 'copy',
      created_at: '2026-06-04T00:00:00.000Z',
    });
  });

  it('maps SQLite rows back to prompt history items', () => {
    const row: PromptHistoryRow = {
      id: 'history-2',
      template_id: 'template-2',
      template_title: 'Explain',
      selected_text: 'A complex idea',
      generated_prompt: 'Explain this:\nA complex idea',
      handoff_target: 'chatgpt',
      created_at: '2026-06-04T00:01:00.000Z',
    };

    expect(promptHistoryItemFromRow(row)).toEqual({
      id: 'history-2',
      templateId: 'template-2',
      templateTitle: 'Explain',
      selectedText: 'A complex idea',
      generatedPrompt: 'Explain this:\nA complex idea',
      handoffTarget: 'chatgpt',
      createdAt: '2026-06-04T00:01:00.000Z',
    });
  });

  it('preserves nullable template and handoff values', () => {
    const row: PromptHistoryRow = {
      id: 'history-nullable',
      template_id: null,
      template_title: 'Custom prompt',
      selected_text: 'Unstructured text',
      generated_prompt: 'Custom generated prompt',
      handoff_target: null,
      created_at: '2026-06-04T00:02:00.000Z',
    };

    const item = promptHistoryItemFromRow(row);

    expect(item.templateId).toBeNull();
    expect(item.handoffTarget).toBeNull();
    expect(promptHistoryItemToRow(item)).toEqual(row);
  });
});

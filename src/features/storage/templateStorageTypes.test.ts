import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from '../templates/defaultTemplates';
import {
  getResetDefaultTemplateRows,
  promptTemplateFromRow,
  promptTemplateToRow,
  type PromptTemplateRow,
} from './templateStorageTypes';

describe('template storage mapping', () => {
  it('maps prompt template booleans to SQLite integer flags', () => {
    const row = promptTemplateToRow({
      ...DEFAULT_PROMPT_TEMPLATES[0],
      isFavorite: true,
      isDefault: true,
      isEnabledInPopup: false,
    });

    expect(row.is_favorite).toBe(1);
    expect(row.is_default).toBe(1);
    expect(row.is_enabled_in_popup).toBe(0);
  });

  it('maps SQLite rows back to prompt templates', () => {
    const row: PromptTemplateRow = {
      id: 'stored-template',
      title: 'Stored Template',
      category: 'Coding',
      body: 'Explain this:\n{{selection}}',
      is_favorite: 0,
      is_default: 1,
      is_enabled_in_popup: 1,
      sort_order: 42,
      created_at: '2026-06-04T00:00:00.000Z',
      updated_at: '2026-06-04T00:00:00.000Z',
    };

    expect(promptTemplateFromRow(row)).toEqual({
      id: 'stored-template',
      title: 'Stored Template',
      category: 'Coding',
      body: 'Explain this:\n{{selection}}',
      isFavorite: false,
      isDefault: true,
      isEnabledInPopup: true,
      sortOrder: 42,
      createdAt: '2026-06-04T00:00:00.000Z',
      updatedAt: '2026-06-04T00:00:00.000Z',
    });
  });

  it('falls back to Reading for unknown persisted categories', () => {
    expect(
      promptTemplateFromRow({
        id: 'unknown-category',
        title: 'Unknown Category',
        category: 'Unexpected',
        body: '{{selection}}',
        is_favorite: 0,
        is_default: 0,
        is_enabled_in_popup: 1,
        sort_order: 0,
        created_at: '2026-06-04T00:00:00.000Z',
        updated_at: '2026-06-04T00:00:00.000Z',
      }).category,
    ).toBe('Reading');
  });

  it('builds reset rows from bundled default template values', () => {
    const editedDefault = {
      ...DEFAULT_PROMPT_TEMPLATES[0],
      title: 'Edited locally',
      isFavorite: true,
      isEnabledInPopup: false,
    };

    const [resetRow] = getResetDefaultTemplateRows([DEFAULT_PROMPT_TEMPLATES[0]]);
    const [editedRow] = getResetDefaultTemplateRows([editedDefault]);

    expect(resetRow).toEqual(promptTemplateToRow(DEFAULT_PROMPT_TEMPLATES[0]));
    expect(resetRow.id).toBe(editedRow.id);
    expect(resetRow.title).toBe(DEFAULT_PROMPT_TEMPLATES[0].title);
    expect(resetRow.is_favorite).toBe(DEFAULT_PROMPT_TEMPLATES[0].isFavorite ? 1 : 0);
    expect(resetRow.is_enabled_in_popup).toBe(DEFAULT_PROMPT_TEMPLATES[0].isEnabledInPopup ? 1 : 0);
    expect(resetRow.title).not.toBe(editedRow.title);
    expect(resetRow.is_enabled_in_popup).not.toBe(editedRow.is_enabled_in_popup);
  });
});

import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from '../templates/defaultTemplates';
import {
  NATIVE_POPUP_TEMPLATE_CONTRACT,
  getNativePopupTemplateRows,
  getResetDefaultTemplateRows,
  promptTemplateFromRow,
  promptTemplateToNativePopupTemplateRow,
  promptTemplateToRow,
  type PromptTemplateRow,
} from './templateStorageTypes';

describe('template storage mapping', () => {
  it('names the native popup template contract projection', () => {
    expect(NATIVE_POPUP_TEMPLATE_CONTRACT).toEqual({
      databaseName: 'prompt-actions.db',
      tableName: 'prompt_templates',
      requiredColumns: ['id', 'title', 'body', 'is_enabled_in_popup', 'sort_order'],
      popupEnabledWhereClause: 'is_enabled_in_popup = 1',
      orderByClause: 'sort_order ASC, title COLLATE NOCASE ASC, id COLLATE NOCASE ASC',
    });
  });

  it('maps templates to the native popup projection rows without management-only fields', () => {
    const visibleTemplate = {
      ...DEFAULT_PROMPT_TEMPLATES[0],
      id: 'visible-template',
      title: 'Visible Template',
      isDefault: true,
      isEnabledInPopup: true,
      sortOrder: 7,
    };
    const hiddenTemplate = {
      ...DEFAULT_PROMPT_TEMPLATES[1],
      id: 'hidden-template',
      title: 'Hidden Template',
      isEnabledInPopup: false,
      sortOrder: 8,
    };

    expect(promptTemplateToNativePopupTemplateRow(visibleTemplate)).toEqual({
      id: 'visible-template',
      title: 'Visible Template',
      body: visibleTemplate.body,
      is_enabled_in_popup: 1,
      sort_order: 7,
    });
    expect(getNativePopupTemplateRows([visibleTemplate, hiddenTemplate])).toEqual([
      {
        id: 'visible-template',
        title: 'Visible Template',
        body: visibleTemplate.body,
        is_enabled_in_popup: 1,
        sort_order: 7,
      },
      {
        id: 'hidden-template',
        title: 'Hidden Template',
        body: hiddenTemplate.body,
        is_enabled_in_popup: 0,
        sort_order: 8,
      },
    ]);
  });

  it('maps prompt template booleans to SQLite integer flags without a favorite column', () => {
    const row = promptTemplateToRow({
      ...DEFAULT_PROMPT_TEMPLATES[0],
      isDefault: true,
      isEnabledInPopup: false,
    });

    expect(row).not.toHaveProperty('is_favorite');
    expect(row.is_default).toBe(1);
    expect(row.is_enabled_in_popup).toBe(0);
  });

  it('maps SQLite rows back to prompt templates', () => {
    const row: PromptTemplateRow = {
      id: 'stored-template',
      title: 'Stored Template',
      category: 'Coding',
      body: 'Explain this:\n{{selection}}',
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
      isDefault: true,
      isEnabledInPopup: true,
      sortOrder: 42,
      createdAt: '2026-06-04T00:00:00.000Z',
      updatedAt: '2026-06-04T00:00:00.000Z',
    });
  });

  it('ignores a legacy favorite column while preserving current template fields', () => {
    const legacyRow = {
      id: 'legacy-template',
      title: 'Legacy Template',
      category: 'Writing',
      body: 'Rewrite {{selection}}',
      is_favorite: 1,
      is_default: 0,
      is_enabled_in_popup: 0,
      sort_order: 99,
      created_at: '2026-06-01T00:00:00.000Z',
      updated_at: '2026-06-02T00:00:00.000Z',
    };

    expect(promptTemplateFromRow(legacyRow)).toEqual({
      id: 'legacy-template',
      title: 'Legacy Template',
      category: 'Writing',
      body: 'Rewrite {{selection}}',
      isDefault: false,
      isEnabledInPopup: false,
      sortOrder: 99,
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-02T00:00:00.000Z',
    });
  });

  it('falls back to Reading for unknown persisted categories', () => {
    expect(
      promptTemplateFromRow({
        id: 'unknown-category',
        title: 'Unknown Category',
        category: 'Unexpected',
        body: '{{selection}}',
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
      isEnabledInPopup: false,
    };

    const [resetRow] = getResetDefaultTemplateRows([DEFAULT_PROMPT_TEMPLATES[0]]);
    const [editedRow] = getResetDefaultTemplateRows([editedDefault]);

    expect(resetRow).toEqual(promptTemplateToRow(DEFAULT_PROMPT_TEMPLATES[0]));
    expect(resetRow.id).toBe(editedRow.id);
    expect(resetRow.title).toBe(DEFAULT_PROMPT_TEMPLATES[0].title);
    expect(resetRow.is_enabled_in_popup).toBe(DEFAULT_PROMPT_TEMPLATES[0].isEnabledInPopup ? 1 : 0);
    expect(resetRow.title).not.toBe(editedRow.title);
    expect(resetRow.is_enabled_in_popup).not.toBe(editedRow.is_enabled_in_popup);
  });
});

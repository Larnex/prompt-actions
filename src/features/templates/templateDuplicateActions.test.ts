import { describe, expect, it } from 'vitest';

import { duplicatePromptTemplate } from './templateDuplicateActions';
import type { PromptTemplate } from './templateTypes';

const baseTemplate: PromptTemplate = {
  id: 'summarize',
  title: 'Summarize',
  category: 'Reading',
  body: 'Summarize this:\n{{selection}}',
  isFavorite: true,
  isDefault: true,
  isEnabledInPopup: false,
  sortOrder: 3,
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
};

const timestamp = '2026-06-04T12:34:56.789Z';

describe('duplicatePromptTemplate', () => {
  it('creates a local non-default copy with preserved editable fields', () => {
    const duplicate = duplicatePromptTemplate(baseTemplate, [baseTemplate], timestamp);

    expect(duplicate).toMatchObject({
      title: 'Summarize Copy',
      category: 'Reading',
      body: baseTemplate.body,
      isFavorite: true,
      isDefault: false,
      isEnabledInPopup: false,
      sortOrder: 4,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    expect(duplicate.id).not.toBe(baseTemplate.id);
  });

  it('chooses unique duplicate titles and ids', () => {
    const existingDuplicate = duplicatePromptTemplate(baseTemplate, [baseTemplate], timestamp);
    const duplicate = duplicatePromptTemplate(
      baseTemplate,
      [baseTemplate, existingDuplicate, { ...existingDuplicate, id: `${existingDuplicate.id}-2`, title: 'Summarize Copy 2' }],
      timestamp,
    );

    expect(duplicate.title).toBe('Summarize Copy 3');
    expect(duplicate.id).toBe(`${existingDuplicate.id}-3`);
  });

  it('uses a safe title when the source title is blank', () => {
    const duplicate = duplicatePromptTemplate({ ...baseTemplate, title: '   ' }, [baseTemplate], timestamp);

    expect(duplicate.title).toBe('Untitled template Copy');
  });
});

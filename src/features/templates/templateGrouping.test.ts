import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { groupTemplatesByCategory } from './templateGrouping';

describe('groupTemplatesByCategory', () => {
  it('groups default templates by represented PRD categories', () => {
    const groups = groupTemplatesByCategory(DEFAULT_PROMPT_TEMPLATES);

    expect(groups.map((group) => group.category)).toEqual([
      'Reading',
      'Study',
      'Writing',
      'Thinking',
      'Coding',
      'Translation',
    ]);
    expect(groups.every((group) => group.templates.length > 0)).toBe(true);
  });
});

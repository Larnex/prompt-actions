import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { filterTemplates } from './templateFilters';

describe('filterTemplates', () => {
  it('filters templates by title case-insensitively', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery: 'sUmMaRiZe',
    });

    expect(results.map((template) => template.title)).toEqual(['Summarize']);
  });

  it('filters templates by category case-insensitively', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery: 'coding',
    });

    expect(results.map((template) => template.category)).toEqual(['Coding']);
  });

  it('returns every template when search is blank', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery: '   ',
    });

    expect(results.map((template) => template.id)).toEqual(
      DEFAULT_PROMPT_TEMPLATES.map((template) => template.id),
    );
  });
});

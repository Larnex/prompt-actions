import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { filterTemplates } from './templateFilters';

describe('filterTemplates', () => {
  it('filters templates by title case-insensitively', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery: 'sUmMaRiZe',
      favoriteTemplateIds: new Set<string>(),
      showFavoritesOnly: false,
    });

    expect(results.map((template) => template.title)).toEqual(['Summarize']);
  });

  it('filters templates by category case-insensitively', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery: 'coding',
      favoriteTemplateIds: new Set<string>(),
      showFavoritesOnly: false,
    });

    expect(results.map((template) => template.category)).toEqual(['Coding']);
  });

  it('can show only favorite templates', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery: '',
      favoriteTemplateIds: new Set(['default-coding-explain-code']),
      showFavoritesOnly: true,
    });

    expect(results.map((template) => template.id)).toEqual(['default-coding-explain-code']);
  });

  it('combines search and favorites-only filtering', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, {
      searchQuery: 'explain',
      favoriteTemplateIds: new Set(['default-coding-explain-code', 'default-reading-summarize']),
      showFavoritesOnly: true,
    });

    expect(results.map((template) => template.id)).toEqual(['default-coding-explain-code']);
  });
});

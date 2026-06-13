import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { filterTemplates } from './templateFilters';

describe('filterTemplates', () => {
  it('filters templates by title case-insensitively', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, 'sUmMaRiZe');

    expect(results.map((template) => template.title)).toEqual(['Summarize']);
  });

  it('filters templates by body case-insensitively', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, 'technical text');

    expect(results.map((template) => template.title)).toEqual(['Explain code']);
  });

  it('does not match removed legacy category values', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, 'coding');

    expect(results).toEqual([]);
  });

  it('returns every template when search is blank', () => {
    const results = filterTemplates(DEFAULT_PROMPT_TEMPLATES, '   ');

    expect(results.map((template) => template.id)).toEqual(
      DEFAULT_PROMPT_TEMPLATES.map((template) => template.id),
    );
  });
});

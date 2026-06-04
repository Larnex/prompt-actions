import { describe, expect, it } from 'vitest';

import {
  generatePromptFromTemplate,
  interpolateSelection,
  templateIncludesSelectionVariable,
} from './templateInterpolation';
import type { PromptTemplate } from './templateTypes';

const baseTemplate: PromptTemplate = {
  id: 'test-template',
  title: 'Test Template',
  category: 'Reading',
  body: 'Selected text:\n{{selection}}',
  isFavorite: false,
  isDefault: true,
  isEnabledInPopup: true,
  sortOrder: 10,
  createdAt: '2026-06-04T00:00:00.000Z',
  updatedAt: '2026-06-04T00:00:00.000Z',
};

describe('interpolateSelection', () => {
  it('replaces a single selection variable with selected text', () => {
    expect(interpolateSelection('Explain this:\n{{selection}}', 'Hello world')).toBe(
      'Explain this:\nHello world',
    );
  });

  it('replaces multiple selection variables in the same template body', () => {
    const templateBody = 'Original:\n{{selection}}\n\nAgain:\n{{selection}}';
    const selectedText = 'Repeat me';

    expect(interpolateSelection(templateBody, selectedText)).toBe(
      'Original:\nRepeat me\n\nAgain:\nRepeat me',
    );
  });

  it('preserves selected text whitespace and line breaks exactly', () => {
    const selectedText = '  First line\n\n\tIndented second line  \nThird line  ';

    expect(interpolateSelection('Before\n{{selection}}\nAfter', selectedText)).toBe(
      'Before\n  First line\n\n\tIndented second line  \nThird line  \nAfter',
    );
  });
});

describe('generatePromptFromTemplate', () => {
  it('returns an empty-selection result for whitespace-only selected text', () => {
    const result = generatePromptFromTemplate(baseTemplate, ' \n\t ');

    expect(result).toEqual({
      status: 'empty-selection',
      prompt: 'Selected text:\n \n\t ',
      message: 'No selected text was provided for this prompt.',
    });
  });
});

describe('templateIncludesSelectionVariable', () => {
  it('returns true when the template body contains the selection variable', () => {
    expect(templateIncludesSelectionVariable(baseTemplate)).toBe(true);
  });

  it('returns false when the template body does not contain the selection variable', () => {
    expect(
      templateIncludesSelectionVariable({
        ...baseTemplate,
        body: 'Explain the text without a variable.',
      }),
    ).toBe(false);
  });
});

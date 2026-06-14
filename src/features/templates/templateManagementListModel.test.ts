import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { getTemplateManagementListModel } from './templateManagementListModel';

const [shownTemplate, secondTemplate] = DEFAULT_PROMPT_TEMPLATES;
const hiddenTemplate = {
  ...secondTemplate,
  id: 'hidden-template',
  title: 'Hidden Template',
  isEnabledInPopup: false,
};

describe('getTemplateManagementListModel', () => {
  it('returns one searchable list instead of splitting shown and hidden templates', () => {
    const model = getTemplateManagementListModel([hiddenTemplate, shownTemplate], '');

    expect(model.filteredTemplates.map((template) => template.id)).toEqual([
      'hidden-template',
      shownTemplate.id,
    ]);
    expect(model.totalTemplateCount).toBe(2);
    expect(model.popupEnabledCount).toBe(1);
    expect(model.isEmpty).toBe(false);
    expect(model.hasNoSearchResults).toBe(false);
  });

  it('filters the single list by title and body', () => {
    const model = getTemplateManagementListModel([shownTemplate, hiddenTemplate], 'hidden');

    expect(model.filteredTemplates).toEqual([hiddenTemplate]);
  });

  it('allows every template to be hidden from the popup without hiding management rows', () => {
    const allHiddenModel = getTemplateManagementListModel(
      [shownTemplate, secondTemplate].map((template) => ({
        ...template,
        isEnabledInPopup: false,
      })),
      '',
    );

    expect(allHiddenModel.totalTemplateCount).toBe(2);
    expect(allHiddenModel.popupEnabledCount).toBe(0);
    expect(allHiddenModel.filteredTemplates).toHaveLength(2);
    expect(allHiddenModel.isEmpty).toBe(false);
  });

  it('distinguishes an empty template list from an empty search result', () => {
    expect(getTemplateManagementListModel([], '')).toMatchObject({
      filteredTemplates: [],
      isEmpty: true,
      hasNoSearchResults: false,
    });

    expect(getTemplateManagementListModel([shownTemplate], 'no-match')).toMatchObject({
      filteredTemplates: [],
      isEmpty: false,
      hasNoSearchResults: true,
    });
  });
});

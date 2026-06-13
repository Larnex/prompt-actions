import { filterTemplates } from './templateFilters';
import type { PromptTemplate } from './templateTypes';

export type TemplateManagementListModel = {
  filteredTemplates: PromptTemplate[];
  totalTemplateCount: number;
  popupEnabledCount: number;
  isEmpty: boolean;
  hasNoSearchResults: boolean;
};

export function getTemplateManagementListModel(
  templates: PromptTemplate[],
  searchQuery: string,
): TemplateManagementListModel {
  const filteredTemplates = filterTemplates(templates, searchQuery);

  return {
    filteredTemplates,
    totalTemplateCount: templates.length,
    popupEnabledCount: templates.filter((template) => template.isEnabledInPopup).length,
    isEmpty: templates.length === 0,
    hasNoSearchResults: templates.length > 0 && filteredTemplates.length === 0,
  };
}

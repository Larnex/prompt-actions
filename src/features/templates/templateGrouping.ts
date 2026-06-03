import { TEMPLATE_CATEGORIES, type PromptTemplate, type TemplateCategory } from './templateTypes';

export type TemplateCategoryGroup = {
  category: TemplateCategory;
  templates: PromptTemplate[];
};

export function groupTemplatesByCategory(templates: PromptTemplate[]): TemplateCategoryGroup[] {
  return TEMPLATE_CATEGORIES.map((category) => ({
    category,
    templates: templates.filter((template) => template.category === category),
  })).filter((group) => group.templates.length > 0);
}

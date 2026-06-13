import type { PromptTemplate } from './templateTypes';

export function filterTemplates(templates: PromptTemplate[], searchQuery: string): PromptTemplate[] {
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

  return templates.filter((template) => {
    if (normalizedQuery.length === 0) {
      return true;
    }

    return templateMatchesSearchQuery(template, normalizedQuery);
  });
}

function templateMatchesSearchQuery(template: PromptTemplate, normalizedQuery: string): boolean {
  return [template.title, template.category, template.body].some((value) =>
    value.toLocaleLowerCase().includes(normalizedQuery),
  );
}

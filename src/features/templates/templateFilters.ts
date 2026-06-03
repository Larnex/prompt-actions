import type { PromptTemplate } from './templateTypes';

export type TemplateFilterOptions = {
  searchQuery: string;
  favoriteTemplateIds: ReadonlySet<string>;
  showFavoritesOnly: boolean;
};

export function filterTemplates(
  templates: PromptTemplate[],
  { searchQuery, favoriteTemplateIds, showFavoritesOnly }: TemplateFilterOptions,
): PromptTemplate[] {
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

  return templates.filter((template) => {
    if (showFavoritesOnly && !favoriteTemplateIds.has(template.id)) {
      return false;
    }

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

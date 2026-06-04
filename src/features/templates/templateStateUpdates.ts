import type { PromptTemplate } from './templateTypes';

export function updateTemplateFavoriteState(
  template: PromptTemplate,
  isFavorite: boolean,
  updatedAt: string,
): PromptTemplate {
  return {
    ...template,
    isFavorite,
    updatedAt,
  };
}

export function updateTemplatePopupEnabledState(
  template: PromptTemplate,
  isEnabledInPopup: boolean,
  updatedAt: string,
): PromptTemplate {
  return {
    ...template,
    isEnabledInPopup,
    updatedAt,
  };
}

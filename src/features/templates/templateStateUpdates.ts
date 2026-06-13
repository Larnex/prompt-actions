import type { PromptTemplate } from './templateTypes';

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

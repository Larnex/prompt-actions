import type { PromptTemplate } from './templateTypes';

export type TemplatePopupVisibilityGroup = {
  key: 'shown' | 'hidden';
  title: string;
  templates: PromptTemplate[];
};

export function groupTemplatesByPopupVisibility(templates: PromptTemplate[]): TemplatePopupVisibilityGroup[] {
  return [
    {
      key: 'shown' as const,
      title: 'Shown in popup',
      templates: templates.filter((template) => template.isEnabledInPopup),
    },
    {
      key: 'hidden' as const,
      title: 'Hidden from popup',
      templates: templates.filter((template) => !template.isEnabledInPopup),
    },
  ].filter((group) => group.templates.length > 0);
}

export const TEMPLATE_CATEGORIES = [
  'Reading',
  'Study',
  'Writing',
  'Thinking',
  'Coding',
  'Translation',
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export type PromptTemplate = {
  id: string;
  title: string;
  category: TemplateCategory;
  body: string;
  isFavorite: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

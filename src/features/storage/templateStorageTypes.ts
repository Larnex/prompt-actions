import { TEMPLATE_CATEGORIES, type PromptTemplate, type TemplateCategory } from '../templates/templateTypes';

export const PROMPT_ACTIONS_DATABASE_NAME = 'prompt-actions.db';
export const PROMPT_TEMPLATES_TABLE_NAME = 'prompt_templates';

export type PromptTemplateRow = {
  id: string;
  title: string;
  category: string;
  body: string;
  is_favorite: number;
  is_default: number;
  is_enabled_in_popup: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type PersistedPromptTemplate = PromptTemplate;

export function promptTemplateToRow(template: PromptTemplate): PromptTemplateRow {
  return {
    id: template.id,
    title: template.title,
    category: template.category,
    body: template.body,
    is_favorite: booleanToSqlInteger(template.isFavorite),
    is_default: booleanToSqlInteger(template.isDefault),
    is_enabled_in_popup: booleanToSqlInteger(template.isEnabledInPopup),
    sort_order: template.sortOrder,
    created_at: template.createdAt,
    updated_at: template.updatedAt,
  };
}

export function getResetDefaultTemplateRows(templates: PromptTemplate[]): PromptTemplateRow[] {
  return templates.map(promptTemplateToRow);
}

export function promptTemplateFromRow(row: PromptTemplateRow): PromptTemplate {
  return {
    id: row.id,
    title: row.title,
    category: normalizeTemplateCategory(row.category),
    body: row.body,
    isFavorite: sqlIntegerToBoolean(row.is_favorite),
    isDefault: sqlIntegerToBoolean(row.is_default),
    isEnabledInPopup: sqlIntegerToBoolean(row.is_enabled_in_popup),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function booleanToSqlInteger(value: boolean): number {
  return value ? 1 : 0;
}

function sqlIntegerToBoolean(value: number): boolean {
  return value === 1;
}

function normalizeTemplateCategory(category: string): TemplateCategory {
  if (isTemplateCategory(category)) {
    return category;
  }

  return 'Reading';
}

function isTemplateCategory(category: string): category is TemplateCategory {
  return TEMPLATE_CATEGORIES.some((templateCategory) => templateCategory === category);
}

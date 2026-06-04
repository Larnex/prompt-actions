import type { PromptTemplate } from './templateTypes';

export function duplicatePromptTemplate(
  sourceTemplate: PromptTemplate,
  existingTemplates: PromptTemplate[],
  timestamp: string,
): PromptTemplate {
  return {
    id: createDuplicateTemplateId(sourceTemplate, timestamp, existingTemplates),
    title: createDuplicateTemplateTitle(sourceTemplate.title, existingTemplates),
    category: sourceTemplate.category,
    body: sourceTemplate.body,
    isFavorite: sourceTemplate.isFavorite,
    isDefault: false,
    isEnabledInPopup: sourceTemplate.isEnabledInPopup,
    sortOrder: getNextTemplateSortOrder(existingTemplates),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function createDuplicateTemplateTitle(sourceTitle: string, existingTemplates: PromptTemplate[]): string {
  const trimmedTitle = sourceTitle.trim() || 'Untitled template';
  const baseTitle = `${trimmedTitle} Copy`;
  const existingTitleSet = new Set(existingTemplates.map((template) => template.title));

  if (!existingTitleSet.has(baseTitle)) {
    return baseTitle;
  }

  let suffix = 2;
  let candidateTitle = `${baseTitle} ${suffix}`;

  while (existingTitleSet.has(candidateTitle)) {
    suffix += 1;
    candidateTitle = `${baseTitle} ${suffix}`;
  }

  return candidateTitle;
}

function createDuplicateTemplateId(
  sourceTemplate: PromptTemplate,
  timestamp: string,
  existingTemplates: PromptTemplate[],
): string {
  const existingIdSet = new Set(existingTemplates.map((template) => template.id));
  const normalizedTimestamp = timestamp.replace(/[^0-9a-z]/gi, '').toLowerCase();
  const normalizedSourceId = sourceTemplate.id.replace(/[^0-9a-z-]/gi, '').toLowerCase() || 'template';
  const baseId = `duplicate-${normalizedSourceId}-${normalizedTimestamp}`;

  if (!existingIdSet.has(baseId)) {
    return baseId;
  }

  let suffix = 2;
  let candidateId = `${baseId}-${suffix}`;

  while (existingIdSet.has(candidateId)) {
    suffix += 1;
    candidateId = `${baseId}-${suffix}`;
  }

  return candidateId;
}

function getNextTemplateSortOrder(templates: PromptTemplate[]): number {
  if (templates.length === 0) {
    return 1;
  }

  return Math.max(...templates.map((template) => template.sortOrder)) + 1;
}

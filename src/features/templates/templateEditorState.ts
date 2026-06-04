import { SELECTION_VARIABLE } from './templateInterpolation';
import type { PromptTemplate, TemplateCategory } from './templateTypes';

export type TemplateEditorDraft = {
  title: string;
  category: TemplateCategory;
  body: string;
  isFavorite: boolean;
  isEnabledInPopup: boolean;
};

export type TemplateEditorValidation = {
  titleError: string | null;
  bodyError: string | null;
  missingSelectionWarning: string | null;
};

export function draftFromTemplate(template: PromptTemplate): TemplateEditorDraft {
  return {
    title: template.title,
    category: template.category,
    body: template.body,
    isFavorite: template.isFavorite,
    isEnabledInPopup: template.isEnabledInPopup,
  };
}

export function createEmptyTemplateDraft(): TemplateEditorDraft {
  return {
    title: '',
    category: 'Reading',
    body: '',
    isFavorite: false,
    isEnabledInPopup: true,
  };
}

export function validateTemplateEditorDraft(draft: TemplateEditorDraft): TemplateEditorValidation {
  return {
    titleError: draft.title.trim().length === 0 ? 'Template title is required.' : null,
    bodyError: draft.body.trim().length === 0 ? 'Template body is required.' : null,
    missingSelectionWarning: draft.body.includes(SELECTION_VARIABLE)
      ? null
      : `This template does not include ${SELECTION_VARIABLE}. It can still be saved, but selected text will not be inserted.`,
  };
}

export function createPromptTemplateFromDraft(
  draft: TemplateEditorDraft,
  existingTemplates: PromptTemplate[],
  timestamp: string,
): PromptTemplate {
  return {
    id: createLocalTemplateId(timestamp, existingTemplates.map((template) => template.id)),
    title: draft.title.trim(),
    category: draft.category,
    body: draft.body,
    isFavorite: draft.isFavorite,
    isDefault: false,
    isEnabledInPopup: draft.isEnabledInPopup,
    sortOrder: getNextTemplateSortOrder(existingTemplates),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function updatePromptTemplateFromDraft(
  template: PromptTemplate,
  draft: TemplateEditorDraft,
  timestamp: string,
): PromptTemplate {
  return {
    ...template,
    title: draft.title.trim(),
    category: draft.category,
    body: draft.body,
    isFavorite: draft.isFavorite,
    isEnabledInPopup: draft.isEnabledInPopup,
    updatedAt: timestamp,
  };
}

function getNextTemplateSortOrder(templates: PromptTemplate[]): number {
  if (templates.length === 0) {
    return 1;
  }

  return Math.max(...templates.map((template) => template.sortOrder)) + 1;
}

function createLocalTemplateId(timestamp: string, existingTemplateIds: string[]): string {
  const existingIdSet = new Set(existingTemplateIds);
  const normalizedTimestamp = timestamp.replace(/[^0-9a-z]/gi, '').toLowerCase();
  const baseId = `user-template-${normalizedTimestamp}`;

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

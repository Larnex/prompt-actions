import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import {
  createEmptyTemplateDraft,
  createPromptTemplateFromDraft,
  draftFromTemplate,
  updatePromptTemplateFromDraft,
  validateTemplateEditorDraft,
  type TemplateEditorDraft,
} from './templateEditorState';

const TIMESTAMP = '2026-06-04T12:34:56.789Z';

const VALID_DRAFT: TemplateEditorDraft = {
  title: ' Explain docs ',
  category: 'Study',
  body: 'Explain this:\n{{selection}}',
  isFavorite: true,
  isEnabledInPopup: false,
};

describe('template editor state', () => {
  it('creates an empty draft with safe defaults', () => {
    expect(createEmptyTemplateDraft()).toEqual({
      title: '',
      category: 'Reading',
      body: '',
      isFavorite: false,
      isEnabledInPopup: true,
    });
  });

  it('creates a draft from an existing template', () => {
    const template = DEFAULT_PROMPT_TEMPLATES[0];

    expect(draftFromTemplate(template)).toEqual({
      title: template.title,
      category: template.category,
      body: template.body,
      isFavorite: template.isFavorite,
      isEnabledInPopup: template.isEnabledInPopup,
    });
  });

  it('blocks blank title and body while warning about missing selection', () => {
    expect(
      validateTemplateEditorDraft({
        title: ' ',
        category: 'Reading',
        body: ' ',
        isFavorite: false,
        isEnabledInPopup: true,
      }),
    ).toEqual({
      titleError: 'Template title is required.',
      bodyError: 'Template body is required.',
      missingSelectionWarning:
        'This template does not include {{selection}}. It can still be saved, but selected text will not be inserted.',
    });
  });

  it('does not warn when the body includes selection', () => {
    expect(validateTemplateEditorDraft(VALID_DRAFT)).toEqual({
      titleError: null,
      bodyError: null,
      missingSelectionWarning: null,
    });
  });

  it('creates a non-default template with timestamps and next sort order', () => {
    const template = createPromptTemplateFromDraft(VALID_DRAFT, DEFAULT_PROMPT_TEMPLATES, TIMESTAMP);

    expect(template).toEqual({
      id: 'user-template-20260604t123456789z',
      title: 'Explain docs',
      category: 'Study',
      body: VALID_DRAFT.body,
      isFavorite: true,
      isDefault: false,
      isEnabledInPopup: false,
      sortOrder: 61,
      createdAt: TIMESTAMP,
      updatedAt: TIMESTAMP,
    });
  });

  it('avoids local id collisions', () => {
    const template = createPromptTemplateFromDraft(
      VALID_DRAFT,
      [
        ...DEFAULT_PROMPT_TEMPLATES,
        {
          ...DEFAULT_PROMPT_TEMPLATES[0],
          id: 'user-template-20260604t123456789z',
          sortOrder: 61,
        },
      ],
      TIMESTAMP,
    );

    expect(template.id).toBe('user-template-20260604t123456789z-2');
    expect(template.sortOrder).toBe(62);
  });

  it('updates editable fields while preserving identity fields', () => {
    const originalTemplate = DEFAULT_PROMPT_TEMPLATES[0];
    const updatedTemplate = updatePromptTemplateFromDraft(originalTemplate, VALID_DRAFT, TIMESTAMP);

    expect(updatedTemplate).toEqual({
      ...originalTemplate,
      title: 'Explain docs',
      category: 'Study',
      body: VALID_DRAFT.body,
      isFavorite: true,
      isEnabledInPopup: false,
      updatedAt: TIMESTAMP,
    });
    expect(updatedTemplate.id).toBe(originalTemplate.id);
    expect(updatedTemplate.createdAt).toBe(originalTemplate.createdAt);
    expect(updatedTemplate.isDefault).toBe(originalTemplate.isDefault);
    expect(updatedTemplate.sortOrder).toBe(originalTemplate.sortOrder);
  });
});

import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { updateTemplatePopupEnabledState } from './templateStateUpdates';

const UPDATED_AT = '2026-06-04T12:00:00.000Z';

describe('template state updates', () => {
  it('updates popup enabled state without changing template content fields', () => {
    const template = DEFAULT_PROMPT_TEMPLATES[0];
    const updatedTemplate = updateTemplatePopupEnabledState(template, false, UPDATED_AT);

    expect(updatedTemplate).toEqual({
      ...template,
      isEnabledInPopup: false,
      updatedAt: UPDATED_AT,
    });
    expect(updatedTemplate.body).toBe(template.body);
  });
});

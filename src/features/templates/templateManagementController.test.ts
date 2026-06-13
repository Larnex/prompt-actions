import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { loadStoredTemplatesState } from './templateManagementController';

const [template] = DEFAULT_PROMPT_TEMPLATES;

describe('template management controller', () => {
  it('initializes template storage before exposing stored templates', async () => {
    const initializeTemplateStorage = vi.fn().mockResolvedValue(undefined);
    const getAllStoredTemplates = vi.fn().mockResolvedValue([template]);

    await expect(
      loadStoredTemplatesState({ initializeTemplateStorage, getAllStoredTemplates }),
    ).resolves.toEqual({ status: 'success', templates: [template] });

    expect(initializeTemplateStorage).toHaveBeenCalledOnce();
    expect(getAllStoredTemplates).toHaveBeenCalledOnce();
    expect(initializeTemplateStorage.mock.invocationCallOrder[0]).toBeLessThan(
      getAllStoredTemplates.mock.invocationCallOrder[0],
    );
  });

  it('keeps storage errors visible for retry UI', async () => {
    const initializeTemplateStorage = vi
      .fn()
      .mockRejectedValue(new Error('sqlite open failed'));
    const getAllStoredTemplates = vi.fn();

    await expect(
      loadStoredTemplatesState({ initializeTemplateStorage, getAllStoredTemplates }),
    ).resolves.toEqual({ status: 'failure', message: 'sqlite open failed' });

    expect(getAllStoredTemplates).not.toHaveBeenCalled();
  });
});

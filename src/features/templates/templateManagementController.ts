import type { PromptTemplate } from './templateTypes';

export type StoredTemplatesState =
  | { status: 'loading' }
  | { status: 'success'; templates: PromptTemplate[] }
  | { status: 'failure'; message: string };

export type TemplateManagementStorage = {
  initializeTemplateStorage: () => Promise<void>;
  getAllStoredTemplates: () => Promise<PromptTemplate[]>;
};

export async function loadStoredTemplatesState(
  storage: TemplateManagementStorage,
): Promise<StoredTemplatesState> {
  try {
    await storage.initializeTemplateStorage();
    const templates = await storage.getAllStoredTemplates();

    return { status: 'success', templates };
  } catch (error) {
    return {
      status: 'failure',
      message: getTemplateManagementErrorMessage(error),
    };
  }
}

export function getTemplateManagementErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Unknown storage error.';
}

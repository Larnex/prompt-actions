import type { PromptTemplate } from './templateTypes';

export type StoredTemplatesState =
  | { status: 'loading' }
  | { status: 'success'; templates: PromptTemplate[] }
  | { status: 'failure'; message: string };

export type TemplateManagementStorage = {
  initialize: () => Promise<void>;
  getAll: () => Promise<PromptTemplate[]>;
  upsert: (template: PromptTemplate) => Promise<void>;
  delete: (templateId: string) => Promise<void>;
};

export type TemplateManagementState = Readonly<{
  storedTemplates: StoredTemplatesState;
}>;

export type TemplateManagementStore = {
  getState: () => TemplateManagementState;
  subscribe: (listener: () => void) => () => void;
  load: () => Promise<StoredTemplatesState>;
  dispose: () => void;
};

export const initialTemplateManagementState: TemplateManagementState = {
  storedTemplates: { status: 'loading' },
};

export function createTemplateManagementStore(
  storage: TemplateManagementStorage,
): TemplateManagementStore {
  const listeners = new Set<() => void>();
  let state = initialTemplateManagementState;
  let isDisposed = false;

  function setState(nextState: TemplateManagementState) {
    if (isDisposed) {
      return;
    }

    state = nextState;
    listeners.forEach((listener) => listener());
  }

  async function readStoredTemplates(): Promise<StoredTemplatesState> {
    try {
      await storage.initialize();
      const templates = await storage.getAll();

      return { status: 'success', templates };
    } catch (error) {
      return {
        status: 'failure',
        message: getTemplateManagementErrorMessage(error),
      };
    }
  }

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    // A loaded list stays visible while it refreshes; only a failure goes back to loading.
    load: async () => {
      if (state.storedTemplates.status === 'failure') {
        setState({ ...state, storedTemplates: { status: 'loading' } });
      }

      const storedTemplates = await readStoredTemplates();
      setState({ ...state, storedTemplates });

      return storedTemplates;
    },
    dispose: () => {
      isDisposed = true;
      listeners.clear();
    },
  };
}

export function getTemplateManagementErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Unknown storage error.';
}

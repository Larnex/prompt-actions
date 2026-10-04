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
};

const initialTemplateManagementState: TemplateManagementState = {
  storedTemplates: { status: 'loading' },
};

export function createTemplateManagementStore(
  storage: TemplateManagementStorage,
): TemplateManagementStore {
  const listeners = new Set<() => void>();
  let state = initialTemplateManagementState;
  // Bumped by every load and by the last unsubscribe; a load commits only if it is still current.
  let loadGeneration = 0;

  function setState(nextState: TemplateManagementState) {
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

  // A loaded list stays visible while it refreshes; only a failure goes back to loading.
  async function load(): Promise<StoredTemplatesState> {
    loadGeneration += 1;
    const generation = loadGeneration;

    if (state.storedTemplates.status === 'failure') {
      setState({ ...state, storedTemplates: { status: 'loading' } });
    }

    const storedTemplates = await readStoredTemplates();

    if (generation === loadGeneration) {
      setState({ ...state, storedTemplates });
    }

    return storedTemplates;
  }

  return {
    getState: () => state,
    // The subscription is the store's lifetime: the first listener loads, and the last
    // unsubscribe discards whatever is still in flight. State is kept for a re-subscribe.
    subscribe: (listener) => {
      listeners.add(listener);

      if (listeners.size === 1) {
        void load();
      }

      return () => {
        if (listeners.delete(listener) && listeners.size === 0) {
          loadGeneration += 1;
        }
      };
    },
    load,
  };
}

export function getTemplateManagementErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Unknown storage error.';
}

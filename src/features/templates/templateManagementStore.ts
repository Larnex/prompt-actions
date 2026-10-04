import { duplicatePromptTemplate } from './templateDuplicateActions';
import {
  createPromptTemplateFromDraft,
  updatePromptTemplateFromDraft,
  type TemplateEditorDraft,
} from './templateEditorState';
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

export type TemplateActionOutcome =
  | { status: 'saved'; template: PromptTemplate; message: string }
  | { status: 'failed'; message: string }
  | { status: 'saved-refresh-failed'; template: PromptTemplate; message: string };

export type TemplateManagementStoreOptions = {
  now?: () => string;
};

export type TemplateManagementState = Readonly<{
  storedTemplates: StoredTemplatesState;
}>;

export type TemplateManagementStore = {
  getState: () => TemplateManagementState;
  subscribe: (listener: () => void) => () => void;
  load: () => Promise<StoredTemplatesState>;
  // Resolve to null when ignored: a write is pending or there is no loaded list to build on.
  createTemplate: (draft: TemplateEditorDraft) => Promise<TemplateActionOutcome | null>;
  updateTemplate: (
    template: PromptTemplate,
    draft: TemplateEditorDraft,
  ) => Promise<TemplateActionOutcome | null>;
  duplicateTemplate: (template: PromptTemplate) => Promise<TemplateActionOutcome | null>;
  deleteTemplate: (template: PromptTemplate) => Promise<TemplateActionOutcome | null>;
  dispose: () => void;
};

export const initialTemplateManagementState: TemplateManagementState = {
  storedTemplates: { status: 'loading' },
};

export function createTemplateManagementStore(
  storage: TemplateManagementStorage,
  { now = () => new Date().toISOString() }: TemplateManagementStoreOptions = {},
): TemplateManagementStore {
  const listeners = new Set<() => void>();
  let state = initialTemplateManagementState;
  let isDisposed = false;
  let isWritePending = false;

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

  // A loaded list stays visible while it refreshes; only a failure goes back to loading.
  async function refresh(): Promise<StoredTemplatesState> {
    if (state.storedTemplates.status === 'failure') {
      setState({ ...state, storedTemplates: { status: 'loading' } });
    }

    const storedTemplates = await readStoredTemplates();
    setState({ ...state, storedTemplates });

    return storedTemplates;
  }

  type WritePlan = {
    template: PromptTemplate;
    write: () => Promise<void>;
    // Past-tense confirmation without the final period, e.g. "Brief template saved locally".
    done: string;
    failurePrefix: string;
  };

  async function performWrite({
    template,
    write,
    done,
    failurePrefix,
  }: WritePlan): Promise<TemplateActionOutcome> {
    try {
      await write();
    } catch (error) {
      // No refresh: the write failed, so the loaded list is still right, and a failed
      // refresh would swap the list for the failure view and hide the open editor.
      return {
        status: 'failed',
        message: `${failurePrefix} ${getTemplateManagementErrorMessage(error)}`,
      };
    }

    const refreshed = await refresh();

    if (refreshed.status === 'failure') {
      return {
        status: 'saved-refresh-failed',
        template,
        message: `${done}, but the list could not be refreshed. ${refreshed.message}`,
      };
    }

    return { status: 'saved', template, message: `${done}.` };
  }

  // Writes are serialized: a call made while one is pending is ignored.
  async function runWrite(
    plan: (templates: PromptTemplate[]) => WritePlan,
  ): Promise<TemplateActionOutcome | null> {
    if (isWritePending || state.storedTemplates.status !== 'success') {
      return null;
    }

    isWritePending = true;

    try {
      return await performWrite(plan(state.storedTemplates.templates));
    } finally {
      isWritePending = false;
    }
  }

  function saveWritePlan(template: PromptTemplate): WritePlan {
    return {
      template,
      write: () => storage.upsert(template),
      done: `${template.title} template saved locally`,
      failurePrefix: 'Could not save template.',
    };
  }

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    load: refresh,
    createTemplate: (draft) =>
      runWrite((templates) =>
        saveWritePlan(createPromptTemplateFromDraft(draft, templates, now())),
      ),
    updateTemplate: (template, draft) =>
      runWrite(() => saveWritePlan(updatePromptTemplateFromDraft(template, draft, now()))),
    duplicateTemplate: (template) =>
      runWrite((templates) => {
        const duplicate = duplicatePromptTemplate(template, templates, now());

        return {
          ...saveWritePlan(duplicate),
          done: `${duplicate.title} duplicated locally`,
          failurePrefix: 'Could not duplicate template.',
        };
      }),
    deleteTemplate: (template) =>
      runWrite(() => ({
        template,
        write: () => storage.delete(template.id),
        done: `${template.title} template deleted locally`,
        failurePrefix: 'Could not delete template.',
      })),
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

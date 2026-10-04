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

export type TemplateEditorTarget =
  | { mode: 'create' }
  | { mode: 'edit'; templateId: string };

export type TemplateManagementState = Readonly<{
  storedTemplates: StoredTemplatesState;
  editor: TemplateEditorTarget | null;
  pendingDeleteTemplateId: string | null;
  // The template whose write is in flight; null when idle.
  writingTemplateId: string | null;
  // The latest write outcome for the status line. A failed save shows in `editorError` instead.
  status: TemplateActionOutcome | null;
  // Why the last save failed, shown by the open editor. Opening or closing the editor clears it.
  editorError: string | null;
}>;

export type TemplateManagementStore = {
  getState: () => TemplateManagementState;
  subscribe: (listener: () => void) => () => void;
  load: () => Promise<StoredTemplatesState>;
  // Resolve to null when ignored: a write is pending or there is no loaded list to build on.
  // Saves the draft as the open editor's target: creates in create mode, updates the stored template in edit mode.
  // Resolves to null when no editor is open or the edited template is no longer listed.
  saveEditor: (draft: TemplateEditorDraft) => Promise<TemplateActionOutcome | null>;
  // Template actions take an id and act on the stored template; they resolve to null when it is not listed.
  duplicateTemplate: (templateId: string) => Promise<TemplateActionOutcome | null>;
  openEditor: (target: TemplateEditorTarget) => void;
  closeEditor: () => void;
  requestDelete: (templateId: string) => void;
  cancelDelete: () => void;
  // Resolve to null when there is no delete request to confirm, or the write is ignored.
  confirmDelete: () => Promise<TemplateActionOutcome | null>;
  togglePopupVisibility: (templateId: string) => Promise<TemplateActionOutcome | null>;
};

const initialTemplateManagementState: TemplateManagementState = {
  storedTemplates: { status: 'loading' },
  editor: null,
  pendingDeleteTemplateId: null,
  writingTemplateId: null,
  status: null,
  editorError: null,
};

export function createTemplateManagementStore(
  storage: TemplateManagementStorage,
  { now = () => new Date().toISOString() }: TemplateManagementStoreOptions = {},
): TemplateManagementStore {
  const listeners = new Set<() => void>();
  let state = initialTemplateManagementState;
  // Bumped by every load and by the last unsubscribe; a load commits only if it is still current.
  let loadGeneration = 0;
  let isWritePending = false;
  // Bumped by the last unsubscribe; a write that settles in a later epoch leaves state alone.
  let disposeEpoch = 0;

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

  type WritePlan = {
    template: PromptTemplate;
    write: () => Promise<void>;
    // Past-tense confirmation without the final period, e.g. "Brief template saved locally".
    done: string;
    failurePrefix: string;
    // Show the template in the list while the write is pending; a failed write restores the list.
    showWhilePending?: boolean;
    // Once the write has landed, close the editor if this says so. A failed write never closes it.
    closesEditor?: (editor: TemplateEditorTarget) => boolean;
    // A failed write is reported by the open editor instead of the status line.
    reportsFailureInEditor?: boolean;
    // Starting the write abandons any delete confirmation.
    clearsPendingDelete?: boolean;
  };

  async function performWrite({
    template,
    write,
    done,
    failurePrefix,
    showWhilePending = false,
  }: WritePlan): Promise<TemplateActionOutcome> {
    const listBeforeWrite = state.storedTemplates;

    if (showWhilePending && listBeforeWrite.status === 'success') {
      setState({
        ...state,
        storedTemplates: {
          status: 'success',
          templates: listBeforeWrite.templates.map((item) =>
            item.id === template.id ? template : item,
          ),
        },
      });
    }

    try {
      await write();
    } catch (error) {
      if (showWhilePending) {
        setState({ ...state, storedTemplates: listBeforeWrite });
      }

      // No refresh: the write failed, so the loaded list is still right, and a failed
      // refresh would swap the list for the failure view and hide the open editor.
      return {
        status: 'failed',
        message: `${failurePrefix} ${getTemplateManagementErrorMessage(error)}`,
      };
    }

    const refreshed = await load();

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
    plan: (templates: PromptTemplate[]) => WritePlan | null,
  ): Promise<TemplateActionOutcome | null> {
    if (isWritePending || state.storedTemplates.status !== 'success') {
      return null;
    }

    const writePlan = plan(state.storedTemplates.templates);

    if (!writePlan) {
      return null;
    }

    isWritePending = true;
    const epoch = disposeEpoch;

    setState({
      ...state,
      pendingDeleteTemplateId: writePlan.clearsPendingDelete ? null : state.pendingDeleteTemplateId,
      writingTemplateId: writePlan.template.id,
      status: null,
      editorError: null,
    });

    try {
      const outcome = await performWrite(writePlan);

      if (epoch === disposeEpoch) {
        setState(settledState(writePlan, outcome));
      } else {
        setState({ ...state, writingTemplateId: null });
      }

      return outcome;
    } finally {
      isWritePending = false;
    }
  }

  function settledState(
    writePlan: WritePlan,
    outcome: TemplateActionOutcome,
  ): TemplateManagementState {
    if (outcome.status === 'failed') {
      // A failed write keeps the editor and any delete confirmation so the user can retry or back out.
      const inEditor = writePlan.reportsFailureInEditor === true;

      return {
        ...state,
        writingTemplateId: null,
        status: inEditor ? null : outcome,
        editorError: inEditor ? outcome.message : null,
      };
    }

    const { editor } = state;

    return {
      ...state,
      writingTemplateId: null,
      status: outcome,
      pendingDeleteTemplateId: null,
      editor: editor && writePlan.closesEditor?.(editor) ? null : editor,
    };
  }

  function clearPendingDelete() {
    if (state.pendingDeleteTemplateId !== null) {
      setState({ ...state, pendingDeleteTemplateId: null });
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
          disposeEpoch += 1;
        }
      };
    },
    load,
    saveEditor: (draft) =>
      runWrite((templates) => {
        const { editor } = state;

        if (!editor) {
          return null;
        }

        let saved: PromptTemplate;

        if (editor.mode === 'create') {
          saved = createPromptTemplateFromDraft(draft, templates, now());
        } else {
          const current = templates.find((item) => item.id === editor.templateId);

          if (!current) {
            return null;
          }

          saved = updatePromptTemplateFromDraft(current, draft, now());
        }

        return {
          ...saveWritePlan(saved),
          closesEditor: () => true,
          reportsFailureInEditor: true,
          clearsPendingDelete: true,
        };
      }),
    duplicateTemplate: (templateId) =>
      runWrite((templates) => {
        const source = templates.find((item) => item.id === templateId);

        if (!source) {
          return null;
        }

        const duplicate = duplicatePromptTemplate(source, templates, now());

        return {
          ...saveWritePlan(duplicate),
          done: `${duplicate.title} duplicated locally`,
          failurePrefix: 'Could not duplicate template.',
          closesEditor: () => true,
          clearsPendingDelete: true,
        };
      }),
    togglePopupVisibility: (templateId) =>
      runWrite((templates) => {
        const current = templates.find((item) => item.id === templateId);

        if (!current) {
          return null;
        }

        const toggled: PromptTemplate = {
          ...current,
          isEnabledInPopup: !current.isEnabledInPopup,
          updatedAt: now(),
        };

        return {
          ...saveWritePlan(toggled),
          done: toggled.isEnabledInPopup
            ? `${toggled.title} will appear in the native popup`
            : `${toggled.title} is hidden from the native popup`,
          failurePrefix: 'Could not save template setting.',
          showWhilePending: true,
        };
      }),
    openEditor: (target) => {
      setState({ ...state, editor: target, pendingDeleteTemplateId: null, editorError: null });
    },
    closeEditor: () => {
      setState({ ...state, editor: null, pendingDeleteTemplateId: null, editorError: null });
    },
    requestDelete: (templateId) => {
      setState({ ...state, pendingDeleteTemplateId: templateId, status: null });
    },
    cancelDelete: clearPendingDelete,
    confirmDelete: () =>
      runWrite((templates) => {
        const template = templates.find((item) => item.id === state.pendingDeleteTemplateId);

        if (!template) {
          return null;
        }

        return {
          template,
          write: () => storage.delete(template.id),
          done: `${template.title} template deleted locally`,
          failurePrefix: 'Could not delete template.',
          closesEditor: (editor) =>
            editor.mode === 'edit' && editor.templateId === template.id,
        };
      }),
  };
}

export function getTemplateManagementErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Unknown storage error.';
}

import { useState, useSyncExternalStore } from 'react';

import type { TemplateEditorDraft } from './templateEditorState';
import type { PromptTemplate } from './templateTypes';
import {
  createTemplateManagementStore,
  initialTemplateManagementState,
  type StoredTemplatesState,
  type TemplateActionOutcome,
  type TemplateManagementState,
  type TemplateManagementStorage,
  type TemplateManagementStore,
} from './templateManagementStore';

type TemplateManagementBinding = {
  state: TemplateManagementState;
  load: () => Promise<StoredTemplatesState>;
  createTemplate: (draft: TemplateEditorDraft) => Promise<TemplateActionOutcome | null>;
  updateTemplate: (
    template: PromptTemplate,
    draft: TemplateEditorDraft,
  ) => Promise<TemplateActionOutcome | null>;
  duplicateTemplate: (template: PromptTemplate) => Promise<TemplateActionOutcome | null>;
  deleteTemplate: (template: PromptTemplate) => Promise<TemplateActionOutcome | null>;
};

export function useTemplateManagementStore(
  storage: TemplateManagementStorage,
): TemplateManagementBinding {
  const [mount] = useState(() => createTemplateManagementMount(storage));
  const state = useSyncExternalStore(mount.subscribe, mount.getState, mount.getState);

  return {
    state,
    load: mount.load,
    createTemplate: mount.createTemplate,
    updateTemplate: mount.updateTemplate,
    duplicateTemplate: mount.duplicateTemplate,
    deleteTemplate: mount.deleteTemplate,
  };
}

// The subscription owns the store: each subscribe (mount, Fast Refresh) creates and
// loads a live one, and unsubscribing disposes it.
function createTemplateManagementMount(storage: TemplateManagementStorage) {
  let store: TemplateManagementStore | null = null;

  return {
    subscribe: (listener: () => void) => {
      const mountedStore = createTemplateManagementStore(storage);
      store = mountedStore;
      mountedStore.subscribe(listener);
      void mountedStore.load();

      return () => {
        mountedStore.dispose();

        if (store === mountedStore) {
          store = null;
        }
      };
    },
    getState: () => (store ? store.getState() : initialTemplateManagementState),
    load: () =>
      store ? store.load() : Promise.resolve(initialTemplateManagementState.storedTemplates),
    createTemplate: (draft: TemplateEditorDraft) =>
      store ? store.createTemplate(draft) : Promise.resolve(null),
    updateTemplate: (template: PromptTemplate, draft: TemplateEditorDraft) =>
      store ? store.updateTemplate(template, draft) : Promise.resolve(null),
    duplicateTemplate: (template: PromptTemplate) =>
      store ? store.duplicateTemplate(template) : Promise.resolve(null),
    deleteTemplate: (template: PromptTemplate) =>
      store ? store.deleteTemplate(template) : Promise.resolve(null),
  };
}

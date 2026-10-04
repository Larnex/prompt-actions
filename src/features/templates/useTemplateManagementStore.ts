import { useState, useSyncExternalStore } from 'react';

import type { TemplateEditorDraft } from './templateEditorState';
import {
  createTemplateManagementStore,
  type StoredTemplatesState,
  type TemplateActionOutcome,
  type TemplateManagementState,
  type TemplateManagementStorage,
} from './templateManagementStore';
import type { PromptTemplate } from './templateTypes';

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
  togglePopupVisibility: (template: PromptTemplate) => Promise<TemplateActionOutcome | null>;
};

export function useTemplateManagementStore(
  storage: TemplateManagementStorage,
): TemplateManagementBinding {
  const [store] = useState(() => createTemplateManagementStore(storage));
  const state = useSyncExternalStore(store.subscribe, store.getState);

  return {
    state,
    load: store.load,
    createTemplate: store.createTemplate,
    updateTemplate: store.updateTemplate,
    duplicateTemplate: store.duplicateTemplate,
    deleteTemplate: store.deleteTemplate,
    togglePopupVisibility: store.togglePopupVisibility,
  };
}

import { useState, useSyncExternalStore } from 'react';

import {
  createTemplateManagementStore,
  type StoredTemplatesState,
  type TemplateManagementState,
  type TemplateManagementStorage,
} from './templateManagementStore';

type TemplateManagementBinding = {
  state: TemplateManagementState;
  load: () => Promise<StoredTemplatesState>;
};

export function useTemplateManagementStore(
  storage: TemplateManagementStorage,
): TemplateManagementBinding {
  const [store] = useState(() => createTemplateManagementStore(storage));
  const state = useSyncExternalStore(store.subscribe, store.getState);

  return { state, load: store.load };
}

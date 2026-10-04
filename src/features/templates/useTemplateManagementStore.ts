import { useState, useSyncExternalStore } from 'react';

import {
  createTemplateManagementStore,
  initialTemplateManagementState,
  type StoredTemplatesState,
  type TemplateManagementState,
  type TemplateManagementStorage,
  type TemplateManagementStore,
} from './templateManagementStore';

type TemplateManagementBinding = {
  state: TemplateManagementState;
  load: () => Promise<StoredTemplatesState>;
};

export function useTemplateManagementStore(
  storage: TemplateManagementStorage,
): TemplateManagementBinding {
  const [mount] = useState(() => createTemplateManagementMount(storage));
  const state = useSyncExternalStore(mount.subscribe, mount.getState, mount.getState);

  return { state, load: mount.load };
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
  };
}

import { useState, useSyncExternalStore } from 'react';

import {
  createTemplateManagementStore,
  type TemplateManagementState,
  type TemplateManagementStorage,
  type TemplateManagementStore,
} from './templateManagementStore';

type TemplateManagementBinding = Omit<TemplateManagementStore, 'getState' | 'subscribe'> & {
  state: TemplateManagementState;
};

export function useTemplateManagementStore(
  storage: TemplateManagementStorage,
): TemplateManagementBinding {
  const [{ getState, subscribe, ...actions }] = useState(() =>
    createTemplateManagementStore(storage),
  );
  const state = useSyncExternalStore(subscribe, getState);

  return { state, ...actions };
}

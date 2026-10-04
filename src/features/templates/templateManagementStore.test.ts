import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import {
  createTemplateManagementStore,
  type TemplateManagementStorage,
} from './templateManagementStore';
import type { PromptTemplate } from './templateTypes';

const [template, otherTemplate] = DEFAULT_PROMPT_TEMPLATES;

type FakeTemplateStorage = {
  storage: TemplateManagementStorage;
  failWith: (error: unknown) => void;
  succeed: () => void;
  hold: () => () => void;
};

function createFakeTemplateStorage(initialTemplates: PromptTemplate[] = []): FakeTemplateStorage {
  const templates = new Map(initialTemplates.map((item) => [item.id, item]));
  let failure: { error: unknown } | null = null;
  let gate: Promise<void> = Promise.resolve();

  async function settle() {
    await gate;

    if (failure) {
      throw failure.error;
    }
  }

  return {
    storage: {
      initialize: settle,
      getAll: async () => {
        await settle();
        return [...templates.values()];
      },
      upsert: async (item) => {
        await settle();
        templates.set(item.id, item);
      },
      delete: async (templateId) => {
        await settle();
        templates.delete(templateId);
      },
    },
    failWith: (error) => {
      failure = { error };
    },
    succeed: () => {
      failure = null;
    },
    hold: () => {
      let release: () => void = () => undefined;
      gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      return release;
    },
  };
}

describe('template management store', () => {
  describe('first load', () => {
    it('starts in the loading state before anything is loaded', () => {
      const store = createTemplateManagementStore(createFakeTemplateStorage([template]).storage);

      expect(store.getState().storedTemplates).toEqual({ status: 'loading' });
    });

    it('exposes the stored templates after a successful load', async () => {
      const store = createTemplateManagementStore(
        createFakeTemplateStorage([template, otherTemplate]).storage,
      );

      await store.load();

      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [template, otherTemplate],
      });
    });

    it('shows the failure state with the storage message, not an empty list', async () => {
      const fake = createFakeTemplateStorage([template]);
      fake.failWith(new Error('sqlite open failed'));
      const store = createTemplateManagementStore(fake.storage);

      await store.load();

      expect(store.getState().storedTemplates).toEqual({
        status: 'failure',
        message: 'sqlite open failed',
      });
    });

    it('falls back to a generic message when the storage error has none', async () => {
      const fake = createFakeTemplateStorage();
      fake.failWith('boom');
      const store = createTemplateManagementStore(fake.storage);

      await store.load();

      expect(store.getState().storedTemplates).toEqual({
        status: 'failure',
        message: 'Unknown storage error.',
      });
    });
  });

  describe('reload', () => {
    it('returns to loading and then succeeds when retried after a failure', async () => {
      const fake = createFakeTemplateStorage([template]);
      fake.failWith(new Error('sqlite open failed'));
      const store = createTemplateManagementStore(fake.storage);
      await store.load();

      fake.succeed();
      const release = fake.hold();
      const retry = store.load();

      expect(store.getState().storedTemplates).toEqual({ status: 'loading' });

      release();
      await retry;

      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [template],
      });
    });

    it('keeps the current list visible while a refresh is in flight', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = createTemplateManagementStore(fake.storage);
      await store.load();

      await fake.storage.upsert(otherTemplate);
      const release = fake.hold();
      const refresh = store.load();

      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [template],
      });

      release();

      await expect(refresh).resolves.toEqual({
        status: 'success',
        templates: [template, otherTemplate],
      });
      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [template, otherTemplate],
      });
    });
  });

  describe('snapshots and subscription', () => {
    it('replaces the snapshot on change and returns the same one between changes', async () => {
      const store = createTemplateManagementStore(createFakeTemplateStorage([template]).storage);
      const before = store.getState();

      expect(store.getState()).toBe(before);

      await store.load();

      expect(store.getState()).not.toBe(before);
      expect(before.storedTemplates).toEqual({ status: 'loading' });
    });

    it('notifies subscribers on change until they unsubscribe', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = createTemplateManagementStore(fake.storage);
      let notifications = 0;
      const unsubscribe = store.subscribe(() => {
        notifications += 1;
      });

      await store.load();

      expect(notifications).toBe(1);

      unsubscribe();
      fake.failWith(new Error('sqlite open failed'));
      await store.load();

      expect(notifications).toBe(1);
    });
  });

  describe('overlapping loads', () => {
    it('ignores an older load that finishes after a newer one', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = createTemplateManagementStore(fake.storage);
      const releaseOlder = fake.hold();
      const olderLoad = store.load();
      const releaseNewer = fake.hold();
      const newerLoad = store.load();

      releaseNewer();
      await newerLoad;
      const afterNewer = store.getState();

      releaseOlder();
      await olderLoad;

      expect(afterNewer.storedTemplates).toEqual({ status: 'success', templates: [template] });
      expect(store.getState()).toBe(afterNewer);
    });
  });

  describe('subscription lifetime', () => {
    it('loads when the first listener subscribes', async () => {
      const store = createTemplateManagementStore(createFakeTemplateStorage([template]).storage);

      store.subscribe(() => undefined);

      await vi.waitFor(() => {
        expect(store.getState().storedTemplates).toEqual({
          status: 'success',
          templates: [template],
        });
      });
    });

    it('discards a load result that arrives after the last unsubscribe', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = createTemplateManagementStore(fake.storage);
      const before = store.getState();
      let notifications = 0;
      const release = fake.hold();
      const unsubscribe = store.subscribe(() => {
        notifications += 1;
      });
      const pendingLoad = store.load();

      unsubscribe();
      release();
      await pendingLoad;

      expect(store.getState()).toBe(before);
      expect(notifications).toBe(0);
    });

    it('discards a load failure that arrives after the last unsubscribe', async () => {
      const fake = createFakeTemplateStorage([template]);
      fake.failWith(new Error('sqlite open failed'));
      const store = createTemplateManagementStore(fake.storage);
      const release = fake.hold();
      const unsubscribe = store.subscribe(() => undefined);
      const pendingLoad = store.load();

      unsubscribe();
      release();
      await pendingLoad;

      expect(store.getState().storedTemplates).toEqual({ status: 'loading' });
    });

    it('keeps its state and reloads when subscribed again', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = createTemplateManagementStore(fake.storage);
      const unsubscribe = store.subscribe(() => undefined);
      await store.load();
      unsubscribe();

      await fake.storage.upsert(otherTemplate);
      store.subscribe(() => undefined);

      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [template],
      });

      await vi.waitFor(() => {
        expect(store.getState().storedTemplates).toEqual({
          status: 'success',
          templates: [template, otherTemplate],
        });
      });
    });
  });
});

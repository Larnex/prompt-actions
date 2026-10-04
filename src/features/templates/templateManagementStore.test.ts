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
  failWriteWith: (error: unknown) => void;
  failReadWith: (error: unknown) => void;
  writes: () => number;
};

function createFakeTemplateStorage(initialTemplates: PromptTemplate[] = []): FakeTemplateStorage {
  const templates = new Map(initialTemplates.map((item) => [item.id, item]));
  let failure: { error: unknown } | null = null;
  let gate: Promise<void> = Promise.resolve();
  let writeFailure: { error: unknown } | null = null;
  let readFailure: { error: unknown } | null = null;
  let writeCount = 0;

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
        if (readFailure) {
          throw readFailure.error;
        }
        return [...templates.values()];
      },
      upsert: async (item) => {
        writeCount += 1;
        await settle();
        if (writeFailure) {
          throw writeFailure.error;
        }
        templates.set(item.id, item);
      },
      delete: async (templateId) => {
        await settle();
        if (writeFailure) {
          throw writeFailure.error;
        }
        templates.delete(templateId);
      },
    },
    failWith: (error) => {
      failure = { error };
    },
    failWriteWith: (error) => {
      writeFailure = { error };
    },
    failReadWith: (error) => {
      readFailure = { error };
    },
    writes: () => writeCount,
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

type Store = ReturnType<typeof createTemplateManagementStore>;
type Draft = Parameters<Store['saveEditor']>[0];

function createViaEditor(store: Store, draft: Draft) {
  store.openEditor({ mode: 'create' });
  return store.saveEditor(draft);
}

function updateViaEditor(store: Store, target: PromptTemplate, draft: Draft) {
  store.openEditor({ mode: 'edit', templateId: target.id });
  return store.saveEditor(draft);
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

  describe('saving a template', () => {
    const draft = { title: '  Brief  ', body: 'Summarize {{selection}}', isEnabledInPopup: true };
    const now = () => '2026-10-04T10:00:00.000Z';

    async function loadedStore(fake: FakeTemplateStorage) {
      const store = createTemplateManagementStore(fake.storage, { now });
      await store.load();
      return store;
    }

    it('creates a template and reports it as saved with the confirmation', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);

      const outcome = await createViaEditor(store, draft);

      expect(outcome).toMatchObject({
        status: 'saved',
        message: 'Brief template saved locally.',
        template: { title: 'Brief', body: draft.body, isDefault: false },
      });
      expect(store.getState().storedTemplates).toMatchObject({
        status: 'success',
        templates: [template, { title: 'Brief' }],
      });
    });

    it('edits a template and reports it as saved', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);

      const outcome = await updateViaEditor(store, template, { ...draft, title: 'Renamed' });

      expect(outcome).toMatchObject({
        status: 'saved',
        message: 'Renamed template saved locally.',
        template: { id: template.id, updatedAt: now() },
      });
      expect(store.getState().storedTemplates).toMatchObject({
        templates: [{ id: template.id, title: 'Renamed' }],
      });
    });

    it('reports a failed write with the storage message and keeps the stored list', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      const outcome = await createViaEditor(store, draft);

      expect(outcome).toEqual({ status: 'failed', message: 'Could not save template. disk full' });
      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [template],
      });
    });

    it('reports a saved write whose refresh failed, naming the template', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failReadWith(new Error('sqlite read failed'));

      const outcome = await updateViaEditor(store, template, { ...draft, title: 'Renamed' });

      expect(outcome).toMatchObject({
        status: 'saved-refresh-failed',
        template: { title: 'Renamed' },
        message: expect.stringContaining('Renamed template saved locally'),
      });
      expect(outcome?.message).toContain('sqlite read failed');
    });

    it('ignores a save made while another write is pending', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      const release = fake.hold();

      const first = createViaEditor(store, draft);
      const second = await createViaEditor(store, { ...draft, title: 'Other' });
      release();
      await first;

      expect(second).toBeNull();
      expect(fake.writes()).toBe(1);
    });

    it('accepts a new save once the previous one settled', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      await createViaEditor(store, draft);

      await expect(createViaEditor(store, { ...draft, title: 'Other' })).resolves.toMatchObject({
        status: 'saved',
      });
    });

    it('ignores a create before the templates have loaded', async () => {
      const store = createTemplateManagementStore(createFakeTemplateStorage().storage, { now });

      await expect(createViaEditor(store, draft)).resolves.toBeNull();
    });
  });
  describe('duplicating and deleting a template', () => {
    const now = () => '2026-10-04T10:00:00.000Z';

    async function loadedStore(fake: FakeTemplateStorage) {
      const store = createTemplateManagementStore(fake.storage, { now });
      await store.load();
      return store;
    }

    it('duplicates a template and reports it as saved', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      const outcome = await store.duplicateTemplate(template.id);

      expect(outcome).toMatchObject({
        status: 'saved',
        message: `${template.title} Copy duplicated locally.`,
        template: { title: `${template.title} Copy`, isDefault: false },
      });
      expect(store.getState().storedTemplates).toMatchObject({
        templates: [template, { title: `${template.title} Copy` }],
      });
    });

    it('reports a failed duplicate without touching the list', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      await expect(store.duplicateTemplate(template.id)).resolves.toEqual({
        status: 'failed',
        message: 'Could not duplicate template. disk full',
      });
      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [template],
      });
    });

    it('reports a duplicate whose refresh failed', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failReadWith(new Error('sqlite read failed'));

      const outcome = await store.duplicateTemplate(template.id);

      expect(outcome).toMatchObject({
        status: 'saved-refresh-failed',
        template: { title: `${template.title} Copy` },
      });
      expect(outcome?.message).toContain('duplicated locally, but the list could not be refreshed');
    });

    it('gives each copy a unique id and title', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      const first = await store.duplicateTemplate(template.id);
      const second = await store.duplicateTemplate(template.id);

      if (first?.status !== 'saved' || second?.status !== 'saved') {
        throw new Error('expected both duplicates to be saved');
      }
      expect(second.template.id).not.toBe(first.template.id);
      expect(second.template.title).not.toBe(first.template.title);
      expect(second.template.id).not.toBe(template.id);
    });

    it('deletes a template and reports it as saved', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template, otherTemplate]));

      store.requestDelete(template.id);
      const outcome = await store.confirmDelete();

      expect(outcome).toEqual({
        status: 'saved',
        template,
        message: `${template.title} template deleted locally.`,
      });
      expect(store.getState().storedTemplates).toEqual({
        status: 'success',
        templates: [otherTemplate],
      });
    });

    it('reports a failed delete and keeps the template', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      store.requestDelete(template.id);

      await expect(store.confirmDelete()).resolves.toEqual({
        status: 'failed',
        message: 'Could not delete template. disk full',
      });
      expect(store.getState().storedTemplates).toMatchObject({ templates: [template] });
    });

    it('reports a delete whose refresh failed', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failReadWith(new Error('sqlite read failed'));

      store.requestDelete(template.id);
      const outcome = await store.confirmDelete();

      expect(outcome).toMatchObject({ status: 'saved-refresh-failed', template });
      expect(outcome?.message).toContain('deleted locally, but the list could not be refreshed');
    });

    it('ignores a delete made while another write is pending', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template, otherTemplate]));
      const fake = createFakeTemplateStorage([template]);
      const pendingStore = await loadedStore(fake);
      const release = fake.hold();

      pendingStore.requestDelete(template.id);
      const first = pendingStore.duplicateTemplate(template.id);
      await expect(pendingStore.confirmDelete()).resolves.toBeNull();
      release();
      await first;

      store.requestDelete(template.id);
      await expect(store.confirmDelete()).resolves.toMatchObject({ status: 'saved' });
    });
  });

  describe('delete confirmation', () => {
    const now = () => '2026-10-04T10:00:00.000Z';

    async function loadedStore(fake: FakeTemplateStorage) {
      const store = createTemplateManagementStore(fake.storage, { now });
      await store.load();
      return store;
    }

    it('asks for confirmation without deleting', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);

      store.requestDelete(template.id);

      expect(store.getState().pendingDeleteTemplateId).toBe(template.id);
      expect(store.getState().storedTemplates).toMatchObject({ templates: [template] });
    });

    it('drops the request on cancel, so confirm then does nothing', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      store.requestDelete(template.id);
      store.cancelDelete();

      expect(store.getState().pendingDeleteTemplateId).toBeNull();
      await expect(store.confirmDelete()).resolves.toBeNull();
      expect(store.getState().storedTemplates).toMatchObject({ templates: [template] });
    });

    it('does nothing when confirmed without a prior request', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      await expect(store.confirmDelete()).resolves.toBeNull();
      expect(store.getState().storedTemplates).toMatchObject({ templates: [template] });
    });

    it('clears the request once the delete is saved', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      store.requestDelete(template.id);
      await store.confirmDelete();

      expect(store.getState().pendingDeleteTemplateId).toBeNull();
    });

    it('keeps the request and the template when the delete fails', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      store.requestDelete(template.id);
      await store.confirmDelete();

      expect(store.getState().pendingDeleteTemplateId).toBe(template.id);
      expect(store.getState().storedTemplates).toMatchObject({ templates: [template] });
    });

    it('drops the request when the editor is closed or another is opened', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      store.openEditor({ mode: 'edit', templateId: template.id });
      store.requestDelete(template.id);
      store.closeEditor();
      expect(store.getState().pendingDeleteTemplateId).toBeNull();

      store.requestDelete(template.id);
      store.openEditor({ mode: 'create' });
      expect(store.getState().pendingDeleteTemplateId).toBeNull();
    });

    it('closes the editor when the open template is deleted', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template, otherTemplate]));

      store.openEditor({ mode: 'edit', templateId: template.id });
      store.requestDelete(template.id);
      await store.confirmDelete();

      expect(store.getState().editor).toBeNull();
    });

    it('leaves the editor open when another template is deleted', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template, otherTemplate]));

      store.openEditor({ mode: 'edit', templateId: template.id });
      store.requestDelete(otherTemplate.id);
      await store.confirmDelete();

      expect(store.getState().editor).toEqual({ mode: 'edit', templateId: template.id });
    });

    it('keeps the editor open when the delete fails', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      store.openEditor({ mode: 'edit', templateId: template.id });
      store.requestDelete(template.id);
      await store.confirmDelete();

      expect(store.getState().editor).toEqual({ mode: 'edit', templateId: template.id });
    });
  });

  describe('editor after a write', () => {
    const now = () => '2026-10-04T10:00:00.000Z';
    const draft = { title: 'Brief', body: 'Summarize the selection.', isEnabledInPopup: true };

    async function loadedStore(fake: FakeTemplateStorage) {
      const store = createTemplateManagementStore(fake.storage, { now });
      await store.load();
      return store;
    }

    it('closes the editor once a create is saved', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      store.openEditor({ mode: 'create' });
      await createViaEditor(store, draft);

      expect(store.getState().editor).toBeNull();
    });

    it('closes the editor once an update is saved', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      store.openEditor({ mode: 'edit', templateId: template.id });
      await updateViaEditor(store, template, draft);

      expect(store.getState().editor).toBeNull();
    });

    it('closes the editor once a duplicate is saved', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      store.openEditor({ mode: 'edit', templateId: template.id });
      await store.duplicateTemplate(template.id);

      expect(store.getState().editor).toBeNull();
    });

    it('keeps the editor open when the save fails', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      store.openEditor({ mode: 'edit', templateId: template.id });
      await updateViaEditor(store, template, draft);

      expect(store.getState().editor).toEqual({ mode: 'edit', templateId: template.id });
    });

    it('leaves the editor alone when only the popup setting is toggled', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template, otherTemplate]));

      store.openEditor({ mode: 'edit', templateId: template.id });
      await store.togglePopupVisibility(otherTemplate.id);

      expect(store.getState().editor).toEqual({ mode: 'edit', templateId: template.id });
    });

    it('leaves state alone when the store is disposed mid-write', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      const unsubscribe = store.subscribe(() => undefined);

      store.openEditor({ mode: 'edit', templateId: template.id });
      store.requestDelete(template.id);
      const release = fake.hold();
      const pending = store.confirmDelete();
      unsubscribe();
      release();
      await pending;

      expect(store.getState().editor).toEqual({ mode: 'edit', templateId: template.id });
      expect(store.getState().pendingDeleteTemplateId).toBe(template.id);
    });
  });

  describe('toggling popup visibility', () => {
    const now = () => '2026-10-04T10:00:00.000Z';

    async function loadedStore(fake: FakeTemplateStorage) {
      const store = createTemplateManagementStore(fake.storage, { now });
      await store.load();
      return store;
    }

    function listedTemplate(store: ReturnType<typeof createTemplateManagementStore>) {
      const { storedTemplates } = store.getState();
      return storedTemplates.status === 'success' ? storedTemplates.templates[0] : undefined;
    }

    it('flips visibility and reports where the template now appears', async () => {
      const visible = { ...template, isEnabledInPopup: true };
      const store = await loadedStore(createFakeTemplateStorage([visible]));

      const outcome = await store.togglePopupVisibility(visible.id);

      expect(outcome).toMatchObject({
        status: 'saved',
        message: `${visible.title} is hidden from the native popup.`,
        template: { isEnabledInPopup: false, updatedAt: now() },
      });
      expect(listedTemplate(store)?.isEnabledInPopup).toBe(false);
    });

    it('says the template will appear when it is switched on', async () => {
      const hidden = { ...template, isEnabledInPopup: false };
      const store = await loadedStore(createFakeTemplateStorage([hidden]));

      await expect(store.togglePopupVisibility(hidden.id)).resolves.toMatchObject({
        message: `${hidden.title} will appear in the native popup.`,
      });
    });

    it('shows the new visibility while the write is pending', async () => {
      const visible = { ...template, isEnabledInPopup: true };
      const fake = createFakeTemplateStorage([visible]);
      const store = await loadedStore(fake);
      const release = fake.hold();

      const pending = store.togglePopupVisibility(visible.id);

      expect(listedTemplate(store)?.isEnabledInPopup).toBe(false);

      release();
      await pending;
    });

    it('puts the old visibility back when the write fails', async () => {
      const visible = { ...template, isEnabledInPopup: true };
      const fake = createFakeTemplateStorage([visible]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      await expect(store.togglePopupVisibility(visible.id)).resolves.toEqual({
        status: 'failed',
        message: 'Could not save template setting. disk full',
      });
      expect(listedTemplate(store)?.isEnabledInPopup).toBe(true);
    });

    it('reports a toggle whose refresh failed', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failReadWith(new Error('sqlite read failed'));

      const outcome = await store.togglePopupVisibility(template.id);

      expect(outcome).toMatchObject({ status: 'saved-refresh-failed' });
      expect(outcome?.message).toContain('could not be refreshed');
    });

    it('applies toggles on different templates without overwriting each other', async () => {
      const first = { ...template, isEnabledInPopup: true };
      const second = { ...otherTemplate, isEnabledInPopup: true };
      const store = await loadedStore(createFakeTemplateStorage([first, second]));

      await store.togglePopupVisibility(first.id);
      await store.togglePopupVisibility(second.id);

      const { storedTemplates } = store.getState();
      const listed = storedTemplates.status === 'success' ? storedTemplates.templates : [];
      expect(listed.map((item) => item.isEnabledInPopup)).toEqual([false, false]);
    });

    it('toggles from the stored visibility each time', async () => {
      const visible = { ...template, isEnabledInPopup: true };
      const store = await loadedStore(createFakeTemplateStorage([visible]));

      await store.togglePopupVisibility(visible.id);
      await store.togglePopupVisibility(visible.id);

      expect(listedTemplate(store)?.isEnabledInPopup).toBe(true);
    });

    it('ignores saveEditor when the edited template is no longer listed', async () => {
      const draft = { title: 'Brief', body: 'Summarize the selection.', isEnabledInPopup: true };
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      store.openEditor({ mode: 'edit', templateId: 'missing' });

      await expect(store.saveEditor(draft)).resolves.toBeNull();
      expect(fake.writes()).toBe(0);
    });

    it('ignores a toggle for a template that is no longer listed', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);

      await expect(store.togglePopupVisibility(otherTemplate.id)).resolves.toBeNull();
      expect(fake.writes()).toBe(0);
    });

    it('ignores a duplicate for a template that is no longer listed', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);

      await expect(store.duplicateTemplate(otherTemplate.id)).resolves.toBeNull();
      expect(fake.writes()).toBe(0);
    });

    it('ignores a toggle made while another write is pending', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      const release = fake.hold();

      const first = store.togglePopupVisibility(template.id);
      await expect(store.togglePopupVisibility(template.id)).resolves.toBeNull();
      release();
      await first;

      expect(fake.writes()).toBe(1);
    });
  });

  describe('write status', () => {
    const draft = { title: 'Brief', body: 'Summarize {{selection}}', isEnabledInPopup: true };

    async function loadedStore(fake: FakeTemplateStorage) {
      const store = createTemplateManagementStore(fake.storage);
      await store.load();
      return store;
    }

    it('marks the template as writing while its write is pending', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      const release = fake.hold();

      const pending = store.togglePopupVisibility(template.id);
      expect(store.getState().writingTemplateId).toBe(template.id);
      release();
      await pending;

      expect(store.getState().writingTemplateId).toBeNull();
    });

    it('keeps the outcome of a finished write as the status', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));

      const outcome = await store.togglePopupVisibility(template.id);

      expect(store.getState().status).toEqual(outcome);
    });

    it('clears the status when the next write starts', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      await store.togglePopupVisibility(template.id);
      const release = fake.hold();

      const pending = store.togglePopupVisibility(template.id);
      expect(store.getState().status).toBeNull();
      release();
      await pending;
    });

    it('clears the status when a delete is requested', async () => {
      const store = await loadedStore(createFakeTemplateStorage([template]));
      await store.togglePopupVisibility(template.id);

      store.requestDelete(template.id);

      expect(store.getState().status).toBeNull();
    });

    it('reports a failed save in the editor and not in the status', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));

      await createViaEditor(store, draft);

      expect(store.getState()).toMatchObject({
        status: null,
        editorError: 'Could not save template. disk full',
        editor: { mode: 'create' },
      });
    });

    it('clears the editor error when the editor is reopened or closed', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      fake.failWriteWith(new Error('disk full'));
      await createViaEditor(store, draft);

      store.closeEditor();

      expect(store.getState().editorError).toBeNull();
    });

    it('reports a failed delete in the status and keeps the editor error empty', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      store.openEditor({ mode: 'edit', templateId: template.id });
      store.requestDelete(template.id);
      fake.failWriteWith(new Error('disk full'));

      await store.confirmDelete();

      expect(store.getState()).toMatchObject({
        status: { status: 'failed', message: 'Could not delete template. disk full' },
        editorError: null,
        pendingDeleteTemplateId: template.id,
      });
    });

    it('ignores saveEditor when no editor is open', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);

      await expect(store.saveEditor(draft)).resolves.toBeNull();
      expect(fake.writes()).toBe(0);
    });

    it('leaves editor and confirmation alone when a delete settles after the last unsubscribe', async () => {
      const fake = createFakeTemplateStorage([template]);
      const store = await loadedStore(fake);
      const unsubscribe = store.subscribe(() => undefined);
      store.openEditor({ mode: 'edit', templateId: template.id });
      store.requestDelete(template.id);
      const release = fake.hold();

      const pending = store.confirmDelete();
      unsubscribe();
      release();
      await pending;

      expect(store.getState()).toMatchObject({
        editor: { mode: 'edit' },
        pendingDeleteTemplateId: template.id,
        status: null,
        writingTemplateId: null,
      });
    });
  });
});

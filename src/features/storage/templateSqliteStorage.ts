import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_PROMPT_TEMPLATES } from '../templates/defaultTemplates';
import type { PromptTemplate } from '../templates/templateTypes';
import {
  PROMPT_ACTIONS_DATABASE_NAME,
  PROMPT_TEMPLATES_TABLE_NAME,
  getResetDefaultTemplateRows,
  promptTemplateFromRow,
  promptTemplateToRow,
  type PromptTemplateRow,
} from './templateStorageTypes';

const TEMPLATE_STORAGE_METADATA_TABLE_NAME = 'template_storage_metadata';
const DEFAULT_TEMPLATES_SEEDED_METADATA_KEY = 'default_templates_seeded';

const CREATE_PROMPT_TEMPLATES_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS ${PROMPT_TEMPLATES_TABLE_NAME} (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  body TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  is_enabled_in_popup INTEGER NOT NULL DEFAULT 1 CHECK (is_enabled_in_popup IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

const CREATE_TEMPLATE_STORAGE_METADATA_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS ${TEMPLATE_STORAGE_METADATA_TABLE_NAME} (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
`;

const SELECT_TEMPLATE_ROWS_SQL = `
SELECT
  id,
  title,
  category,
  body,
  is_default,
  is_enabled_in_popup,
  sort_order,
  created_at,
  updated_at
FROM ${PROMPT_TEMPLATES_TABLE_NAME}
`;

const UPSERT_TEMPLATE_SQL = `
INSERT INTO ${PROMPT_TEMPLATES_TABLE_NAME} (
  id,
  title,
  category,
  body,
  is_default,
  is_enabled_in_popup,
  sort_order,
  created_at,
  updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(id) DO UPDATE SET
  title = excluded.title,
  category = excluded.category,
  body = excluded.body,
  is_default = excluded.is_default,
  is_enabled_in_popup = excluded.is_enabled_in_popup,
  sort_order = excluded.sort_order,
  updated_at = excluded.updated_at;
`;

type CountRow = {
  template_count: number;
};

type MetadataRow = {
  value: string;
};

type TableInfoRow = {
  name: string;
};

let databasePromise: Promise<SQLiteDatabase> | null = null;
let storageOperationQueue: Promise<void> = Promise.resolve();

export async function openPromptActionsDatabase(): Promise<SQLiteDatabase> {
  databasePromise ??= openDatabaseAsync(PROMPT_ACTIONS_DATABASE_NAME);
  return databasePromise;
}

export async function initializeTemplateStorage(database?: SQLiteDatabase): Promise<void> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
  });
}

export async function getAllStoredTemplates(database?: SQLiteDatabase): Promise<PromptTemplate[]> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    return getAllStoredTemplatesWithDatabase(database);
  }

  return runQueuedStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
    return getAllStoredTemplatesWithDatabase(activeDatabase);
  });
}

export async function getPopupEnabledTemplates(database?: SQLiteDatabase): Promise<PromptTemplate[]> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    return getPopupEnabledTemplatesWithDatabase(database);
  }

  return runQueuedStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
    return getPopupEnabledTemplatesWithDatabase(activeDatabase);
  });
}

export async function upsertStoredTemplate(
  template: PromptTemplate,
  database?: SQLiteDatabase,
): Promise<void> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    await upsertStoredTemplateWithDatabase(template, database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
    await upsertStoredTemplateWithDatabase(template, activeDatabase);
  });
}

export async function deleteStoredTemplate(
  templateId: string,
  database?: SQLiteDatabase,
): Promise<void> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    await deleteStoredTemplateWithDatabase(templateId, database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
    await deleteStoredTemplateWithDatabase(templateId, activeDatabase);
  });
}

export async function resetDefaultStoredTemplates(database?: SQLiteDatabase): Promise<void> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    await resetDefaultStoredTemplatesWithDatabase(database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
    await resetDefaultStoredTemplatesWithDatabase(activeDatabase);
  });
}

export async function runQueuedStorageOperation<T>(
  operation: (database: SQLiteDatabase) => Promise<T>,
): Promise<T> {
  const runOperation = storageOperationQueue.then(async () => {
    const database = await openPromptActionsDatabase();
    return operation(database);
  });

  storageOperationQueue = runOperation.then(
    () => undefined,
    () => undefined,
  );

  return runOperation;
}

async function initializeTemplateStorageWithDatabase(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(CREATE_PROMPT_TEMPLATES_TABLE_SQL);
  await migrateFavoriteColumnIfPresent(database);
  await database.execAsync(CREATE_TEMPLATE_STORAGE_METADATA_TABLE_SQL);

  const row = await database.getFirstAsync<CountRow>(
    `SELECT COUNT(*) AS template_count FROM ${PROMPT_TEMPLATES_TABLE_NAME}`,
  );

  const templateCount = row?.template_count ?? 0;
  const hasSeededDefaults = await getHasSeededDefaultTemplates(database);

  if (templateCount > 0) {
    if (!hasSeededDefaults) {
      await setHasSeededDefaultTemplates(database);
    }

    return;
  }

  if (hasSeededDefaults) {
    return;
  }

  for (const template of DEFAULT_PROMPT_TEMPLATES) {
    await upsertStoredTemplateWithDatabase(template, database);
  }

  await setHasSeededDefaultTemplates(database);
}

async function migrateFavoriteColumnIfPresent(database: SQLiteDatabase): Promise<void> {
  const tableInfoRows = await database.getAllAsync<TableInfoRow>(
    `PRAGMA table_info(${PROMPT_TEMPLATES_TABLE_NAME})`,
  );
  const columnNames = new Set(tableInfoRows.map((row) => row.name));

  if (!columnNames.has('is_favorite')) {
    return;
  }

  await database.execAsync(`
BEGIN TRANSACTION;
ALTER TABLE ${PROMPT_TEMPLATES_TABLE_NAME} RENAME TO ${PROMPT_TEMPLATES_TABLE_NAME}_legacy_favorites;
${CREATE_PROMPT_TEMPLATES_TABLE_SQL}
INSERT INTO ${PROMPT_TEMPLATES_TABLE_NAME} (
  id,
  title,
  category,
  body,
  is_default,
  is_enabled_in_popup,
  sort_order,
  created_at,
  updated_at
)
SELECT
  id,
  title,
  category,
  body,
  is_default,
  is_enabled_in_popup,
  sort_order,
  created_at,
  updated_at
FROM ${PROMPT_TEMPLATES_TABLE_NAME}_legacy_favorites;
DROP TABLE ${PROMPT_TEMPLATES_TABLE_NAME}_legacy_favorites;
COMMIT;
`);
}

async function getHasSeededDefaultTemplates(database: SQLiteDatabase): Promise<boolean> {
  const row = await database.getFirstAsync<MetadataRow>(
    `SELECT value FROM ${TEMPLATE_STORAGE_METADATA_TABLE_NAME} WHERE key = ?`,
    DEFAULT_TEMPLATES_SEEDED_METADATA_KEY,
  );

  return row?.value === 'true';
}

async function setHasSeededDefaultTemplates(database: SQLiteDatabase): Promise<void> {
  await database.runAsync(
    `INSERT OR REPLACE INTO ${TEMPLATE_STORAGE_METADATA_TABLE_NAME} (key, value) VALUES (?, ?)`,
    DEFAULT_TEMPLATES_SEEDED_METADATA_KEY,
    'true',
  );
}

async function getAllStoredTemplatesWithDatabase(database: SQLiteDatabase): Promise<PromptTemplate[]> {
  const rows = await database.getAllAsync<PromptTemplateRow>(
    `${SELECT_TEMPLATE_ROWS_SQL} ORDER BY sort_order ASC, title COLLATE NOCASE ASC, id COLLATE NOCASE ASC`,
  );

  return rows.map(promptTemplateFromRow);
}

async function getPopupEnabledTemplatesWithDatabase(database: SQLiteDatabase): Promise<PromptTemplate[]> {
  const rows = await database.getAllAsync<PromptTemplateRow>(
    `${SELECT_TEMPLATE_ROWS_SQL} WHERE is_enabled_in_popup = 1 ORDER BY sort_order ASC, title COLLATE NOCASE ASC, id COLLATE NOCASE ASC`,
  );

  return rows.map(promptTemplateFromRow);
}

async function upsertStoredTemplateWithDatabase(
  template: PromptTemplate,
  database: SQLiteDatabase,
): Promise<void> {
  const row = promptTemplateToRow(template);

  await database.runAsync(
    UPSERT_TEMPLATE_SQL,
    row.id,
    row.title,
    row.category,
    row.body,
    row.is_default,
    row.is_enabled_in_popup,
    row.sort_order,
    row.created_at,
    row.updated_at,
  );
}

async function deleteStoredTemplateWithDatabase(
  templateId: string,
  database: SQLiteDatabase,
): Promise<void> {
  await database.runAsync(
    `DELETE FROM ${PROMPT_TEMPLATES_TABLE_NAME} WHERE id = ?`,
    templateId,
  );
}

async function resetDefaultStoredTemplatesWithDatabase(database: SQLiteDatabase): Promise<void> {
  for (const row of getResetDefaultTemplateRows(DEFAULT_PROMPT_TEMPLATES)) {
    await database.runAsync(
      UPSERT_TEMPLATE_SQL,
      row.id,
      row.title,
      row.category,
      row.body,
      row.is_default,
      row.is_enabled_in_popup,
      row.sort_order,
      row.created_at,
      row.updated_at,
    );
  }
}

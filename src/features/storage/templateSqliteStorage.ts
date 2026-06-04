import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_PROMPT_TEMPLATES } from '../templates/defaultTemplates';
import type { PromptTemplate } from '../templates/templateTypes';
import {
  PROMPT_ACTIONS_DATABASE_NAME,
  PROMPT_TEMPLATES_TABLE_NAME,
  promptTemplateFromRow,
  promptTemplateToRow,
  type PromptTemplateRow,
} from './templateStorageTypes';

const CREATE_PROMPT_TEMPLATES_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS ${PROMPT_TEMPLATES_TABLE_NAME} (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  body TEXT NOT NULL,
  is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
  is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  is_enabled_in_popup INTEGER NOT NULL DEFAULT 1 CHECK (is_enabled_in_popup IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

const SELECT_TEMPLATE_ROWS_SQL = `
SELECT
  id,
  title,
  category,
  body,
  is_favorite,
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
  is_favorite,
  is_default,
  is_enabled_in_popup,
  sort_order,
  created_at,
  updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(id) DO UPDATE SET
  title = excluded.title,
  category = excluded.category,
  body = excluded.body,
  is_favorite = excluded.is_favorite,
  is_default = excluded.is_default,
  is_enabled_in_popup = excluded.is_enabled_in_popup,
  sort_order = excluded.sort_order,
  updated_at = excluded.updated_at;
`;

type CountRow = {
  template_count: number;
};

let databasePromise: Promise<SQLiteDatabase> | null = null;
let templateStorageQueue: Promise<void> = Promise.resolve();

export async function openPromptActionsDatabase(): Promise<SQLiteDatabase> {
  databasePromise ??= openDatabaseAsync(PROMPT_ACTIONS_DATABASE_NAME);
  return databasePromise;
}

export async function initializeTemplateStorage(database?: SQLiteDatabase): Promise<void> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    return;
  }

  await runQueuedTemplateStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
  });
}

export async function getAllStoredTemplates(database?: SQLiteDatabase): Promise<PromptTemplate[]> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    return getAllStoredTemplatesWithDatabase(database);
  }

  return runQueuedTemplateStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
    return getAllStoredTemplatesWithDatabase(activeDatabase);
  });
}

export async function getPopupEnabledTemplates(database?: SQLiteDatabase): Promise<PromptTemplate[]> {
  if (database) {
    await initializeTemplateStorageWithDatabase(database);
    return getPopupEnabledTemplatesWithDatabase(database);
  }

  return runQueuedTemplateStorageOperation(async (activeDatabase) => {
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

  await runQueuedTemplateStorageOperation(async (activeDatabase) => {
    await initializeTemplateStorageWithDatabase(activeDatabase);
    await upsertStoredTemplateWithDatabase(template, activeDatabase);
  });
}

async function runQueuedTemplateStorageOperation<T>(
  operation: (database: SQLiteDatabase) => Promise<T>,
): Promise<T> {
  const runOperation = templateStorageQueue.then(async () => {
    const database = await openPromptActionsDatabase();
    return operation(database);
  });

  templateStorageQueue = runOperation.then(
    () => undefined,
    () => undefined,
  );

  return runOperation;
}

async function initializeTemplateStorageWithDatabase(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(CREATE_PROMPT_TEMPLATES_TABLE_SQL);

  const row = await database.getFirstAsync<CountRow>(
    `SELECT COUNT(*) AS template_count FROM ${PROMPT_TEMPLATES_TABLE_NAME}`,
  );

  if ((row?.template_count ?? 0) > 0) {
    return;
  }

  for (const template of DEFAULT_PROMPT_TEMPLATES) {
    await upsertStoredTemplateWithDatabase(template, database);
  }
}

async function getAllStoredTemplatesWithDatabase(database: SQLiteDatabase): Promise<PromptTemplate[]> {
  const rows = await database.getAllAsync<PromptTemplateRow>(
    `${SELECT_TEMPLATE_ROWS_SQL} ORDER BY sort_order ASC, title COLLATE NOCASE ASC`,
  );

  return rows.map(promptTemplateFromRow);
}

async function getPopupEnabledTemplatesWithDatabase(database: SQLiteDatabase): Promise<PromptTemplate[]> {
  const rows = await database.getAllAsync<PromptTemplateRow>(
    `${SELECT_TEMPLATE_ROWS_SQL} WHERE is_enabled_in_popup = 1 ORDER BY sort_order ASC, title COLLATE NOCASE ASC`,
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
    row.is_favorite,
    row.is_default,
    row.is_enabled_in_popup,
    row.sort_order,
    row.created_at,
    row.updated_at,
  );
}

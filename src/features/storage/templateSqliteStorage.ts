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

export async function openPromptActionsDatabase(): Promise<SQLiteDatabase> {
  return openDatabaseAsync(PROMPT_ACTIONS_DATABASE_NAME);
}

export async function initializeTemplateStorage(database?: SQLiteDatabase): Promise<void> {
  const activeDatabase = database ?? (await openPromptActionsDatabase());

  await activeDatabase.execAsync(CREATE_PROMPT_TEMPLATES_TABLE_SQL);

  const row = await activeDatabase.getFirstAsync<CountRow>(
    `SELECT COUNT(*) AS template_count FROM ${PROMPT_TEMPLATES_TABLE_NAME}`,
  );

  if ((row?.template_count ?? 0) > 0) {
    return;
  }

  for (const template of DEFAULT_PROMPT_TEMPLATES) {
    await upsertStoredTemplate(template, activeDatabase);
  }
}

export async function getAllStoredTemplates(database?: SQLiteDatabase): Promise<PromptTemplate[]> {
  const activeDatabase = database ?? (await openPromptActionsDatabase());

  await initializeTemplateStorage(activeDatabase);

  const rows = await activeDatabase.getAllAsync<PromptTemplateRow>(
    `${SELECT_TEMPLATE_ROWS_SQL} ORDER BY sort_order ASC, title COLLATE NOCASE ASC`,
  );

  return rows.map(promptTemplateFromRow);
}

export async function getPopupEnabledTemplates(database?: SQLiteDatabase): Promise<PromptTemplate[]> {
  const activeDatabase = database ?? (await openPromptActionsDatabase());

  await initializeTemplateStorage(activeDatabase);

  const rows = await activeDatabase.getAllAsync<PromptTemplateRow>(
    `${SELECT_TEMPLATE_ROWS_SQL} WHERE is_enabled_in_popup = 1 ORDER BY sort_order ASC, title COLLATE NOCASE ASC`,
  );

  return rows.map(promptTemplateFromRow);
}

export async function upsertStoredTemplate(
  template: PromptTemplate,
  database?: SQLiteDatabase,
): Promise<void> {
  const activeDatabase = database ?? (await openPromptActionsDatabase());
  const row = promptTemplateToRow(template);

  await activeDatabase.runAsync(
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

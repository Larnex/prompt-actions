import type { SQLiteDatabase } from 'expo-sqlite';

import { runQueuedStorageOperation } from './templateSqliteStorage';
import {
  PROMPT_HISTORY_TABLE_NAME,
  promptHistoryItemFromRow,
  promptHistoryItemToRow,
  type PromptHistoryItem,
  type PromptHistoryRow,
} from './historyStorageTypes';

const CREATE_PROMPT_HISTORY_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS ${PROMPT_HISTORY_TABLE_NAME} (
  id TEXT PRIMARY KEY NOT NULL,
  template_id TEXT NULL,
  template_title TEXT NOT NULL,
  selected_text TEXT NOT NULL,
  generated_prompt TEXT NOT NULL,
  handoff_target TEXT NULL,
  created_at TEXT NOT NULL
);
`;

const SELECT_PROMPT_HISTORY_ROWS_SQL = `
SELECT
  id,
  template_id,
  template_title,
  selected_text,
  generated_prompt,
  handoff_target,
  created_at
FROM ${PROMPT_HISTORY_TABLE_NAME}
`;

const INSERT_PROMPT_HISTORY_SQL = `
INSERT INTO ${PROMPT_HISTORY_TABLE_NAME} (
  id,
  template_id,
  template_title,
  selected_text,
  generated_prompt,
  handoff_target,
  created_at
) VALUES (?, ?, ?, ?, ?, ?, ?);
`;

export async function initializeHistoryStorage(database?: SQLiteDatabase): Promise<void> {
  if (database) {
    await initializeHistoryStorageWithDatabase(database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeHistoryStorageWithDatabase(activeDatabase);
  });
}

export async function insertPromptHistoryItem(
  item: PromptHistoryItem,
  database?: SQLiteDatabase,
): Promise<void> {
  if (database) {
    await initializeHistoryStorageWithDatabase(database);
    await insertPromptHistoryItemWithDatabase(item, database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeHistoryStorageWithDatabase(activeDatabase);
    await insertPromptHistoryItemWithDatabase(item, activeDatabase);
  });
}

export async function getPromptHistoryItems(database?: SQLiteDatabase): Promise<PromptHistoryItem[]> {
  if (database) {
    await initializeHistoryStorageWithDatabase(database);
    return getPromptHistoryItemsWithDatabase(database);
  }

  return runQueuedStorageOperation(async (activeDatabase) => {
    await initializeHistoryStorageWithDatabase(activeDatabase);
    return getPromptHistoryItemsWithDatabase(activeDatabase);
  });
}

export async function deletePromptHistoryItem(
  historyItemId: string,
  database?: SQLiteDatabase,
): Promise<void> {
  if (database) {
    await initializeHistoryStorageWithDatabase(database);
    await deletePromptHistoryItemWithDatabase(historyItemId, database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeHistoryStorageWithDatabase(activeDatabase);
    await deletePromptHistoryItemWithDatabase(historyItemId, activeDatabase);
  });
}

export async function clearPromptHistory(database?: SQLiteDatabase): Promise<void> {
  if (database) {
    await initializeHistoryStorageWithDatabase(database);
    await clearPromptHistoryWithDatabase(database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeHistoryStorageWithDatabase(activeDatabase);
    await clearPromptHistoryWithDatabase(activeDatabase);
  });
}

async function initializeHistoryStorageWithDatabase(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(CREATE_PROMPT_HISTORY_TABLE_SQL);
}

async function insertPromptHistoryItemWithDatabase(
  item: PromptHistoryItem,
  database: SQLiteDatabase,
): Promise<void> {
  const row = promptHistoryItemToRow(item);

  await database.runAsync(
    INSERT_PROMPT_HISTORY_SQL,
    row.id,
    row.template_id,
    row.template_title,
    row.selected_text,
    row.generated_prompt,
    row.handoff_target,
    row.created_at,
  );
}

async function getPromptHistoryItemsWithDatabase(
  database: SQLiteDatabase,
): Promise<PromptHistoryItem[]> {
  const rows = await database.getAllAsync<PromptHistoryRow>(
    `${SELECT_PROMPT_HISTORY_ROWS_SQL} ORDER BY created_at DESC, id DESC`,
  );

  return rows.map(promptHistoryItemFromRow);
}

async function deletePromptHistoryItemWithDatabase(
  historyItemId: string,
  database: SQLiteDatabase,
): Promise<void> {
  await database.runAsync(
    `DELETE FROM ${PROMPT_HISTORY_TABLE_NAME} WHERE id = ?`,
    historyItemId,
  );
}

async function clearPromptHistoryWithDatabase(database: SQLiteDatabase): Promise<void> {
  await database.runAsync(`DELETE FROM ${PROMPT_HISTORY_TABLE_NAME}`);
}

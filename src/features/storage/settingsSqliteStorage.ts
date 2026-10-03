import type { SQLiteDatabase } from 'expo-sqlite';

import { runQueuedStorageOperation } from './templateSqliteStorage';
import {
  AI_HANDOFF_TARGETS_TABLE_NAME,
  APP_SETTINGS_TABLE_NAME,
  DEFAULT_AI_HANDOFF_TARGET_SETTINGS,
  aiHandoffTargetSettingFromRow,
  aiHandoffTargetSettingToRow,
  type AiHandoffTargetSetting,
  type AiHandoffTargetSettingRow,
  type AppSettings,
} from './settingsStorageTypes';

const CREATE_APP_SETTINGS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS ${APP_SETTINGS_TABLE_NAME} (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

const CREATE_AI_HANDOFF_TARGETS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS ${AI_HANDOFF_TARGETS_TABLE_NAME} (
  id TEXT PRIMARY KEY NOT NULL,
  label TEXT NOT NULL,
  package_name TEXT NULL,
  fallback_behavior TEXT NOT NULL,
  is_enabled INTEGER NOT NULL CHECK (is_enabled IN (0, 1)),
  sort_order INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);
`;

const SELECT_AI_HANDOFF_TARGET_ROWS_SQL = `
SELECT
  id,
  label,
  package_name,
  fallback_behavior,
  is_enabled,
  sort_order,
  updated_at
FROM ${AI_HANDOFF_TARGETS_TABLE_NAME}
ORDER BY sort_order ASC, label COLLATE NOCASE ASC
`;

export async function initializeSettingsStorage(database?: SQLiteDatabase): Promise<void> {
  if (database) {
    await initializeSettingsStorageWithDatabase(database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeSettingsStorageWithDatabase(activeDatabase);
  });
}

export async function getAppSettings(database?: SQLiteDatabase): Promise<AppSettings> {
  if (database) {
    await initializeSettingsStorageWithDatabase(database);
    return getAppSettingsWithDatabase(database);
  }

  return runQueuedStorageOperation(async (activeDatabase) => {
    await initializeSettingsStorageWithDatabase(activeDatabase);
    return getAppSettingsWithDatabase(activeDatabase);
  });
}

export async function setAiHandoffTargetEnabled(
  id: AiHandoffTargetSetting['id'],
  isEnabled: boolean,
  database?: SQLiteDatabase,
): Promise<void> {
  if (database) {
    await initializeSettingsStorageWithDatabase(database);
    await setAiHandoffTargetEnabledWithDatabase(database, id, isEnabled);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeSettingsStorageWithDatabase(activeDatabase);
    await setAiHandoffTargetEnabledWithDatabase(activeDatabase, id, isEnabled);
  });
}

async function initializeSettingsStorageWithDatabase(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(CREATE_APP_SETTINGS_TABLE_SQL);
  await database.execAsync(CREATE_AI_HANDOFF_TARGETS_TABLE_SQL);

  for (const target of DEFAULT_AI_HANDOFF_TARGET_SETTINGS) {
    const row = aiHandoffTargetSettingToRow(target);

    await database.runAsync(
      `INSERT OR IGNORE INTO ${AI_HANDOFF_TARGETS_TABLE_NAME} (
        id,
        label,
        package_name,
        fallback_behavior,
        is_enabled,
        sort_order,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      row.id,
      row.label,
      row.package_name,
      row.fallback_behavior,
      row.is_enabled,
      row.sort_order,
      row.updated_at,
    );
  }
}

async function getAppSettingsWithDatabase(database: SQLiteDatabase): Promise<AppSettings> {
  const aiTargetRows = await database.getAllAsync<AiHandoffTargetSettingRow>(
    SELECT_AI_HANDOFF_TARGET_ROWS_SQL,
  );

  return {
    aiTargets: normalizeAiTargetRows(aiTargetRows),
  };
}

async function setAiHandoffTargetEnabledWithDatabase(
  database: SQLiteDatabase,
  id: AiHandoffTargetSetting['id'],
  isEnabled: boolean,
): Promise<void> {
  await database.runAsync(
    `UPDATE ${AI_HANDOFF_TARGETS_TABLE_NAME}
     SET is_enabled = ?, updated_at = ?
     WHERE id = ?`,
    isEnabled ? 1 : 0,
    new Date().toISOString(),
    id,
  );
}

function normalizeAiTargetRows(rows: AiHandoffTargetSettingRow[]): AiHandoffTargetSetting[] {
  if (rows.length > 0) {
    return rows.flatMap((row) => {
      const target = aiHandoffTargetSettingFromRow(row);
      return target === null ? [] : [target];
    });
  }

  return DEFAULT_AI_HANDOFF_TARGET_SETTINGS;
}

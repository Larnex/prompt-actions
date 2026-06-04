import type { SQLiteDatabase } from 'expo-sqlite';

import { runQueuedStorageOperation } from './templateSqliteStorage';
import {
  AI_HANDOFF_TARGETS_TABLE_NAME,
  APP_SETTINGS_TABLE_NAME,
  DEFAULT_AI_HANDOFF_TARGET_SETTINGS,
  HISTORY_ENABLED_SETTING_KEY,
  aiHandoffTargetSettingFromRow,
  aiHandoffTargetSettingToRow,
  booleanToSettingsValue,
  settingsValueToBoolean,
  type AiHandoffTargetId,
  type AiHandoffTargetSetting,
  type AiHandoffTargetSettingRow,
  type AppSettingRow,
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

const UPSERT_APP_SETTING_SQL = `
INSERT INTO ${APP_SETTINGS_TABLE_NAME} (key, value, updated_at)
VALUES (?, ?, ?)
ON CONFLICT(key) DO UPDATE SET
  value = excluded.value,
  updated_at = excluded.updated_at;
`;

const UPSERT_AI_TARGET_ENABLED_SQL = `
UPDATE ${AI_HANDOFF_TARGETS_TABLE_NAME}
SET is_enabled = ?, updated_at = ?
WHERE id = ?;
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

export async function setHistoryEnabledSetting(
  isEnabled: boolean,
  updatedAt: string,
  database?: SQLiteDatabase,
): Promise<void> {
  if (database) {
    await initializeSettingsStorageWithDatabase(database);
    await setHistoryEnabledSettingWithDatabase(isEnabled, updatedAt, database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeSettingsStorageWithDatabase(activeDatabase);
    await setHistoryEnabledSettingWithDatabase(isEnabled, updatedAt, activeDatabase);
  });
}

export async function setAiHandoffTargetEnabled(
  targetId: AiHandoffTargetId,
  isEnabled: boolean,
  updatedAt: string,
  database?: SQLiteDatabase,
): Promise<void> {
  if (database) {
    await initializeSettingsStorageWithDatabase(database);
    await setAiHandoffTargetEnabledWithDatabase(targetId, isEnabled, updatedAt, database);
    return;
  }

  await runQueuedStorageOperation(async (activeDatabase) => {
    await initializeSettingsStorageWithDatabase(activeDatabase);
    await setAiHandoffTargetEnabledWithDatabase(targetId, isEnabled, updatedAt, activeDatabase);
  });
}

async function initializeSettingsStorageWithDatabase(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(CREATE_APP_SETTINGS_TABLE_SQL);
  await database.execAsync(CREATE_AI_HANDOFF_TARGETS_TABLE_SQL);

  const now = new Date().toISOString();

  await database.runAsync(
    `INSERT OR IGNORE INTO ${APP_SETTINGS_TABLE_NAME} (key, value, updated_at) VALUES (?, ?, ?)`,
    HISTORY_ENABLED_SETTING_KEY,
    booleanToSettingsValue(true),
    now,
  );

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
  const historySettingRow = await database.getFirstAsync<AppSettingRow>(
    `SELECT key, value, updated_at FROM ${APP_SETTINGS_TABLE_NAME} WHERE key = ?`,
    HISTORY_ENABLED_SETTING_KEY,
  );
  const aiTargetRows = await database.getAllAsync<AiHandoffTargetSettingRow>(
    SELECT_AI_HANDOFF_TARGET_ROWS_SQL,
  );

  return {
    historyEnabled: settingsValueToBoolean(historySettingRow?.value, true),
    aiTargets: normalizeAiTargetRows(aiTargetRows),
  };
}

async function setHistoryEnabledSettingWithDatabase(
  isEnabled: boolean,
  updatedAt: string,
  database: SQLiteDatabase,
): Promise<void> {
  await database.runAsync(
    UPSERT_APP_SETTING_SQL,
    HISTORY_ENABLED_SETTING_KEY,
    booleanToSettingsValue(isEnabled),
    updatedAt,
  );
}

async function setAiHandoffTargetEnabledWithDatabase(
  targetId: AiHandoffTargetId,
  isEnabled: boolean,
  updatedAt: string,
  database: SQLiteDatabase,
): Promise<void> {
  await database.runAsync(
    UPSERT_AI_TARGET_ENABLED_SQL,
    isEnabled ? 1 : 0,
    updatedAt,
    targetId,
  );
}

function normalizeAiTargetRows(rows: AiHandoffTargetSettingRow[]): AiHandoffTargetSetting[] {
  if (rows.length > 0) {
    return rows.map(aiHandoffTargetSettingFromRow);
  }

  return DEFAULT_AI_HANDOFF_TARGET_SETTINGS;
}

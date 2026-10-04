import type { SQLiteDatabase } from 'expo-sqlite';
import { describe, expect, it, vi } from 'vitest';

import {
  DEFAULT_AI_HANDOFF_TARGET_SETTINGS,
  type AiHandoffTargetSettingRow,
} from './settingsStorageTypes';
import { getAppSettings, initializeSettingsStorage, setAiHandoffTargetEnabled } from './settingsSqliteStorage';

vi.mock('expo-sqlite', () => ({
  openDatabaseAsync: vi.fn(),
}));

class FakeSettingsDatabase {
  rows: AiHandoffTargetSettingRow[] = [];

  async execAsync(_sql: string): Promise<void> {}

  async getAllAsync<T>(): Promise<T[]> {
    return [...this.rows].sort((left, right) => left.sort_order - right.sort_order) as T[];
  }

  async runAsync(sql: string, ...params: unknown[]): Promise<void> {
    if (sql.includes('INSERT OR IGNORE INTO ai_handoff_targets')) {
      const row = {
        id: String(params[0]),
        label: String(params[1]),
        package_name: params[2] === null ? null : String(params[2]),
        fallback_behavior: String(params[3]),
        is_enabled: Number(params[4]),
        sort_order: Number(params[5]),
        updated_at: String(params[6]),
      } satisfies AiHandoffTargetSettingRow;

      if (!this.rows.some((existingRow) => existingRow.id === row.id)) {
        this.rows.push(row);
      }
    }

    if (sql.includes('UPDATE ai_handoff_targets')) {
      const isEnabled = Number(params[0]);
      const updatedAt = String(params[1]);
      const id = String(params[2]);
      this.rows = this.rows.map((row) =>
        row.id === id ? { ...row, is_enabled: isEnabled, updated_at: updatedAt } : row,
      );
    }
  }
}

describe('settings SQLite storage', () => {
  it('seeds supported AI handoff targets as enabled by default', async () => {
    const database = new FakeSettingsDatabase();

    await initializeSettingsStorage(database as unknown as SQLiteDatabase);

    expect(database.rows.map((row) => [row.id, row.is_enabled])).toEqual([
      ['chatgpt', 1],
      ['claude', 1],
      ['gemini', 1],
    ]);
  });

  it('persists user AI handoff target visibility choices without reseeding over them', async () => {
    const database = new FakeSettingsDatabase();

    await initializeSettingsStorage(database as unknown as SQLiteDatabase);
    await setAiHandoffTargetEnabled('claude', false, database as unknown as SQLiteDatabase);
    await initializeSettingsStorage(database as unknown as SQLiteDatabase);

    const settings = await getAppSettings(database as unknown as SQLiteDatabase);

    expect(settings.aiTargets).toEqual(
      DEFAULT_AI_HANDOFF_TARGET_SETTINGS.map((target) => ({
        ...target,
        isEnabled: target.id === 'claude' ? false : true,
        updatedAt: target.id === 'claude' ? expect.any(String) : target.updatedAt,
      })),
    );
  });

  it('allows every supported AI handoff target to be disabled', async () => {
    const database = new FakeSettingsDatabase();

    await initializeSettingsStorage(database as unknown as SQLiteDatabase);
    await Promise.all(
      DEFAULT_AI_HANDOFF_TARGET_SETTINGS.map((target) =>
        setAiHandoffTargetEnabled(target.id, false, database as unknown as SQLiteDatabase),
      ),
    );

    const settings = await getAppSettings(database as unknown as SQLiteDatabase);

    expect(settings.aiTargets.every((target) => !target.isEnabled)).toBe(true);
  });

  it('drops stored rows with unknown AI handoff target ids', async () => {
    const database = new FakeSettingsDatabase();
    database.rows = [
      {
        id: 'unknown',
        label: 'Unknown',
        package_name: null,
        fallback_behavior: 'copy-open-app',
        is_enabled: 1,
        sort_order: 5,
        updated_at: '2026-06-04T00:00:00.000Z',
      },
    ];

    const settings = await getAppSettings(database as unknown as SQLiteDatabase);

    expect(settings.aiTargets.map((target) => target.id)).toEqual(['chatgpt', 'claude', 'gemini']);
  });
});

import type { SQLiteDatabase } from 'expo-sqlite';
import { describe, expect, it, vi } from 'vitest';

import { initializeTemplateStorage } from './templateSqliteStorage';
import { PROMPT_TEMPLATES_TABLE_NAME } from './templateStorageTypes';

vi.mock('expo-sqlite', () => ({
  openDatabaseAsync: vi.fn(),
}));

type LegacyPromptTemplateRow = {
  id: string;
  title: string;
  category?: string;
  body: string;
  is_favorite?: number;
  is_default: number;
  is_enabled_in_popup: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type MigratedPromptTemplateRow = Omit<LegacyPromptTemplateRow, 'category' | 'is_favorite'>;

const legacyTemplateRow = {
  id: 'legacy-hidden-template',
  title: 'Legacy Hidden Template',
  category: 'Writing',
  body: 'Rewrite {{selection}}',
  is_favorite: 1,
  is_default: 0,
  is_enabled_in_popup: 0,
  sort_order: 12,
  created_at: '2026-06-01T00:00:00.000Z',
  updated_at: '2026-06-02T00:00:00.000Z',
} satisfies LegacyPromptTemplateRow;

const expectedMigratedTemplateRow = {
  id: 'legacy-hidden-template',
  title: 'Legacy Hidden Template',
  body: 'Rewrite {{selection}}',
  is_default: 0,
  is_enabled_in_popup: 0,
  sort_order: 12,
  created_at: '2026-06-01T00:00:00.000Z',
  updated_at: '2026-06-02T00:00:00.000Z',
} satisfies MigratedPromptTemplateRow;

type TableInfoRow = {
  name: string;
};

type CountRow = {
  template_count: number;
};

type MetadataRow = {
  value: string;
};

class FakeTemplateDatabase {
  rows: LegacyPromptTemplateRow[] = [legacyTemplateRow];
  hasCategoryColumn = true;
  hasFavoriteColumn = true;
  hasSeededDefaults = false;

  async execAsync(sql: string): Promise<void> {
    if (sql.includes(`ALTER TABLE ${PROMPT_TEMPLATES_TABLE_NAME} RENAME TO`)) {
      this.removeLegacyTemplateColumns();
    }
  }

  async getAllAsync<T>(sql: string): Promise<T[]> {
    if (sql.includes(`PRAGMA table_info(${PROMPT_TEMPLATES_TABLE_NAME})`)) {
      return this.getCurrentColumnNames().map((name) => ({ name }) satisfies TableInfoRow) as T[];
    }

    return [];
  }

  async getFirstAsync<T>(sql: string): Promise<T | null> {
    if (sql.includes(`COUNT(*) AS template_count FROM ${PROMPT_TEMPLATES_TABLE_NAME}`)) {
      return { template_count: this.rows.length } satisfies CountRow as T;
    }

    if (sql.includes('template_storage_metadata')) {
      if (!this.hasSeededDefaults) {
        return null;
      }

      return { value: 'true' } satisfies MetadataRow as T;
    }

    return null;
  }

  async runAsync(sql: string, ..._params: unknown[]): Promise<void> {
    if (sql.includes('template_storage_metadata')) {
      this.hasSeededDefaults = true;
    }
  }

  private getCurrentColumnNames(): string[] {
    return [
      'id',
      'title',
      ...(this.hasCategoryColumn ? ['category'] : []),
      'body',
      ...(this.hasFavoriteColumn ? ['is_favorite'] : []),
      'is_default',
      'is_enabled_in_popup',
      'sort_order',
      'created_at',
      'updated_at',
    ];
  }

  private removeLegacyTemplateColumns(): void {
    this.hasCategoryColumn = false;
    this.hasFavoriteColumn = false;
    this.rows = this.rows.map(({ category: _legacyCategory, is_favorite: _legacyFavorite, ...row }) => row);
  }
}

describe('template SQLite storage initialization', () => {
  it('removes legacy category and favorite columns while preserving existing template fields', async () => {
    const database = new FakeTemplateDatabase();

    await initializeTemplateStorage(database as unknown as SQLiteDatabase);

    expect(database.hasCategoryColumn).toBe(false);
    expect(database.hasFavoriteColumn).toBe(false);
    expect(database.rows).toEqual([expectedMigratedTemplateRow]);
    expect(database.hasSeededDefaults).toBe(true);
  });
});

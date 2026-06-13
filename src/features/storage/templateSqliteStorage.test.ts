import type { SQLiteDatabase } from 'expo-sqlite';
import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from '../templates/defaultTemplates';
import { initializeTemplateStorage, resetDefaultStoredTemplates } from './templateSqliteStorage';
import { PROMPT_TEMPLATES_TABLE_NAME, type PromptTemplateRow } from './templateStorageTypes';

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

const currentPromptTemplateColumnNames = [
  'id',
  'title',
  'body',
  'is_default',
  'is_enabled_in_popup',
  'sort_order',
  'created_at',
  'updated_at',
];

const customTemplateRow = {
  id: 'custom-template',
  title: 'Custom Template',
  body: 'Custom prompt for {{selection}}',
  is_default: 0,
  is_enabled_in_popup: 0,
  sort_order: 999,
  created_at: '2026-06-10T00:00:00.000Z',
  updated_at: '2026-06-10T00:00:00.000Z',
} satisfies PromptTemplateRow;

const modifiedDefaultTemplateRow = {
  id: DEFAULT_PROMPT_TEMPLATES[0].id,
  title: 'User-edited default title',
  body: 'User-edited default body',
  is_default: 1,
  is_enabled_in_popup: 0,
  sort_order: 123,
  created_at: DEFAULT_PROMPT_TEMPLATES[0].createdAt,
  updated_at: '2026-06-11T00:00:00.000Z',
} satisfies PromptTemplateRow;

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

class FakeResetTemplateDatabase {
  rows: PromptTemplateRow[] = [customTemplateRow, modifiedDefaultTemplateRow];
  hasSeededDefaults = true;

  async execAsync(_sql: string): Promise<void> {}

  async getAllAsync<T>(sql: string): Promise<T[]> {
    if (sql.includes(`PRAGMA table_info(${PROMPT_TEMPLATES_TABLE_NAME})`)) {
      return currentPromptTemplateColumnNames.map((name) => ({ name }) satisfies TableInfoRow) as T[];
    }

    return [];
  }

  async getFirstAsync<T>(sql: string): Promise<T | null> {
    if (sql.includes(`COUNT(*) AS template_count FROM ${PROMPT_TEMPLATES_TABLE_NAME}`)) {
      return { template_count: this.rows.length } satisfies CountRow as T;
    }

    if (sql.includes('template_storage_metadata')) {
      return this.hasSeededDefaults ? ({ value: 'true' } satisfies MetadataRow as T) : null;
    }

    return null;
  }

  async runAsync(sql: string, ...params: unknown[]): Promise<void> {
    if (!sql.includes(`INSERT INTO ${PROMPT_TEMPLATES_TABLE_NAME}`)) {
      return;
    }

    this.upsertPromptTemplateRow({
      id: String(params[0]),
      title: String(params[1]),
      body: String(params[2]),
      is_default: Number(params[3]),
      is_enabled_in_popup: Number(params[4]),
      sort_order: Number(params[5]),
      created_at: String(params[6]),
      updated_at: String(params[7]),
    });
  }

  private upsertPromptTemplateRow(row: PromptTemplateRow): void {
    const existingRowIndex = this.rows.findIndex((existingRow) => existingRow.id === row.id);

    if (existingRowIndex === -1) {
      this.rows.push(row);
      return;
    }

    this.rows[existingRowIndex] = {
      ...this.rows[existingRowIndex],
      title: row.title,
      body: row.body,
      is_default: row.is_default,
      is_enabled_in_popup: row.is_enabled_in_popup,
      sort_order: row.sort_order,
      updated_at: row.updated_at,
    };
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

  it('resets bundled default templates without deleting custom templates', async () => {
    const database = new FakeResetTemplateDatabase();

    await resetDefaultStoredTemplates(database as unknown as SQLiteDatabase);

    expect(database.rows).toContainEqual(customTemplateRow);
    expect(database.rows).toHaveLength(DEFAULT_PROMPT_TEMPLATES.length + 1);
    expect(database.rows.find((row) => row.id === DEFAULT_PROMPT_TEMPLATES[0].id)).toMatchObject({
      title: DEFAULT_PROMPT_TEMPLATES[0].title,
      body: DEFAULT_PROMPT_TEMPLATES[0].body,
      is_default: 1,
      is_enabled_in_popup: 1,
      sort_order: DEFAULT_PROMPT_TEMPLATES[0].sortOrder,
      updated_at: DEFAULT_PROMPT_TEMPLATES[0].updatedAt,
    });
  });
});

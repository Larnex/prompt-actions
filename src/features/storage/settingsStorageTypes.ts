export const APP_SETTINGS_TABLE_NAME = 'app_settings';
export const AI_HANDOFF_TARGETS_TABLE_NAME = 'ai_handoff_targets';
export const HISTORY_ENABLED_SETTING_KEY = 'history_enabled';

export type AiHandoffTargetId = 'chatgpt' | 'claude' | 'gemini';

export type AiHandoffFallbackBehavior = 'copy-open-app' | 'share' | 'copy-only';

export type AiHandoffTargetSetting = {
  id: AiHandoffTargetId;
  label: string;
  packageName: string | null;
  fallbackBehavior: AiHandoffFallbackBehavior;
  isEnabled: boolean;
  sortOrder: number;
  updatedAt: string;
};

export type AppSettings = {
  historyEnabled: boolean;
  aiTargets: AiHandoffTargetSetting[];
};

export type AppSettingRow = {
  key: string;
  value: string;
  updated_at: string;
};

export type AiHandoffTargetSettingRow = {
  id: string;
  label: string;
  package_name: string | null;
  fallback_behavior: string;
  is_enabled: number;
  sort_order: number;
  updated_at: string;
};

export const DEFAULT_AI_HANDOFF_TARGET_SETTINGS: AiHandoffTargetSetting[] = [
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    packageName: 'com.openai.chatgpt',
    fallbackBehavior: 'copy-open-app',
    isEnabled: true,
    sortOrder: 10,
    updatedAt: '2026-06-04T00:00:00.000Z',
  },
  {
    id: 'claude',
    label: 'Claude',
    packageName: 'com.anthropic.claude',
    fallbackBehavior: 'copy-open-app',
    isEnabled: true,
    sortOrder: 20,
    updatedAt: '2026-06-04T00:00:00.000Z',
  },
  {
    id: 'gemini',
    label: 'Gemini',
    packageName: 'com.google.android.apps.bard',
    fallbackBehavior: 'copy-open-app',
    isEnabled: true,
    sortOrder: 30,
    updatedAt: '2026-06-04T00:00:00.000Z',
  },
];

export function booleanToSettingsValue(value: boolean): string {
  return value ? 'true' : 'false';
}

export function settingsValueToBoolean(value: string | null | undefined, fallback: boolean): boolean {
  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  return fallback;
}

export function aiHandoffTargetSettingToRow(
  target: AiHandoffTargetSetting,
): AiHandoffTargetSettingRow {
  return {
    id: target.id,
    label: target.label,
    package_name: target.packageName,
    fallback_behavior: target.fallbackBehavior,
    is_enabled: target.isEnabled ? 1 : 0,
    sort_order: target.sortOrder,
    updated_at: target.updatedAt,
  };
}

export function aiHandoffTargetSettingFromRow(
  row: AiHandoffTargetSettingRow,
): AiHandoffTargetSetting {
  return {
    id: normalizeAiHandoffTargetId(row.id),
    label: row.label,
    packageName: row.package_name,
    fallbackBehavior: normalizeFallbackBehavior(row.fallback_behavior),
    isEnabled: row.is_enabled === 1,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

function normalizeAiHandoffTargetId(id: string): AiHandoffTargetId {
  if (id === 'chatgpt' || id === 'claude' || id === 'gemini') {
    return id;
  }

  return 'chatgpt';
}

function normalizeFallbackBehavior(fallbackBehavior: string): AiHandoffFallbackBehavior {
  if (
    fallbackBehavior === 'copy-open-app' ||
    fallbackBehavior === 'share' ||
    fallbackBehavior === 'copy-only'
  ) {
    return fallbackBehavior;
  }

  return 'copy-open-app';
}

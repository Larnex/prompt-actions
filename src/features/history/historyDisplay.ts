import type { PromptHistoryItem } from '../storage';

export const HISTORY_PROMPT_PREVIEW_MAX_LENGTH = 220;

export function getHistoryPromptPreview(
  generatedPrompt: string,
  maxLength = HISTORY_PROMPT_PREVIEW_MAX_LENGTH,
): string {
  const normalizedPrompt = generatedPrompt.trim();

  if (normalizedPrompt.length <= maxLength) {
    return normalizedPrompt;
  }

  return `${normalizedPrompt.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function formatHistoryCreatedAt(createdAt: string): string {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return createdAt;
  }

  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function getHistorySummary(items: PromptHistoryItem[]): string {
  if (items.length === 0) {
    return 'No saved prompts yet.';
  }

  if (items.length === 1) {
    return '1 saved prompt.';
  }

  return `${items.length} saved prompts.`;
}

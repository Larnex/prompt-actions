export const PROMPT_HISTORY_TABLE_NAME = 'prompt_history';

export type PromptHistoryItem = {
  id: string;
  templateId: string | null;
  templateTitle: string;
  selectedText: string;
  generatedPrompt: string;
  handoffTarget: string | null;
  createdAt: string;
};

export type PromptHistoryRow = {
  id: string;
  template_id: string | null;
  template_title: string;
  selected_text: string;
  generated_prompt: string;
  handoff_target: string | null;
  created_at: string;
};

export function promptHistoryItemToRow(item: PromptHistoryItem): PromptHistoryRow {
  return {
    id: item.id,
    template_id: item.templateId,
    template_title: item.templateTitle,
    selected_text: item.selectedText,
    generated_prompt: item.generatedPrompt,
    handoff_target: item.handoffTarget,
    created_at: item.createdAt,
  };
}

export function promptHistoryItemFromRow(row: PromptHistoryRow): PromptHistoryItem {
  return {
    id: row.id,
    templateId: row.template_id,
    templateTitle: row.template_title,
    selectedText: row.selected_text,
    generatedPrompt: row.generated_prompt,
    handoffTarget: row.handoff_target,
    createdAt: row.created_at,
  };
}

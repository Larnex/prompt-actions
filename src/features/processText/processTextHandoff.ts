export type AndroidProcessTextHandoff = {
  selectedText: string;
  isReadOnly: boolean;
  receivedAt: string;
  source: 'android-process-text';
};

export function hasSelectedText(
  handoff: AndroidProcessTextHandoff | null,
): handoff is AndroidProcessTextHandoff {
  return handoff !== null && handoff.selectedText.trim().length > 0;
}


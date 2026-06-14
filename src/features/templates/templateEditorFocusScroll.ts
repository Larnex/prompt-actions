export type TemplateEditorFocusField = 'title' | 'body';

const FOCUS_SCROLL_OFFSETS: Record<TemplateEditorFocusField, number> = {
  title: 120,
  body: 360,
};

export function getTemplateEditorFocusScrollY(field: TemplateEditorFocusField): number {
  return FOCUS_SCROLL_OFFSETS[field];
}

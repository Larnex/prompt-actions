import type { PromptTemplate } from './templateTypes';

export const SELECTION_VARIABLE = '{{selection}}';

export type PromptInterpolationResult =
  | {
      status: 'success';
      prompt: string;
    }
  | {
      status: 'empty-selection';
      prompt: string;
      message: string;
    };

export function interpolateSelection(templateBody: string, selectedText: string): string {
  return templateBody.split(SELECTION_VARIABLE).join(selectedText);
}

export function generatePromptFromTemplate(
  template: PromptTemplate,
  selectedText: string,
): PromptInterpolationResult {
  const prompt = interpolateSelection(template.body, selectedText);

  if (selectedText.trim().length === 0) {
    return {
      status: 'empty-selection',
      prompt,
      message: 'No selected text was provided for this prompt.',
    };
  }

  return {
    status: 'success',
    prompt,
  };
}

export function templateIncludesSelectionVariable(template: PromptTemplate): boolean {
  return template.body.includes(SELECTION_VARIABLE);
}

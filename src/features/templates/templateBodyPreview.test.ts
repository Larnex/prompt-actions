import { describe, expect, it } from 'vitest';

import { getTemplateBodyPreview } from './templateBodyPreview';

describe('getTemplateBodyPreview', () => {
  it('normalizes whitespace without truncating short template bodies', () => {
    expect(getTemplateBodyPreview('  Explain this.\n\n{{selection}}  ')).toBe(
      'Explain this. {{selection}}',
    );
  });

  it('truncates long template bodies with an ellipsis', () => {
    expect(getTemplateBodyPreview('Rewrite this text for a beginner audience.', 18)).toBe(
      'Rewrite this text…',
    );
  });
});

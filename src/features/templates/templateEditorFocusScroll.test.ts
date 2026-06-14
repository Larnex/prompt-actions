import { describe, expect, it } from 'vitest';

import { getTemplateEditorFocusScrollY } from './templateEditorFocusScroll';

describe('getTemplateEditorFocusScrollY', () => {
  it('scrolls focused editor fields far enough to stay above the keyboard', () => {
    expect(getTemplateEditorFocusScrollY('title')).toBeGreaterThan(0);
    expect(getTemplateEditorFocusScrollY('body')).toBeGreaterThan(getTemplateEditorFocusScrollY('title'));
  });
});

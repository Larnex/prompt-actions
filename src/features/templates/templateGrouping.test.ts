import { describe, expect, it } from 'vitest';

import { DEFAULT_PROMPT_TEMPLATES } from './defaultTemplates';
import { groupTemplatesByPopupVisibility } from './templateGrouping';

describe('groupTemplatesByPopupVisibility', () => {
  it('groups templates by popup visibility only', () => {
    const hiddenTemplate = {
      ...DEFAULT_PROMPT_TEMPLATES[0],
      id: 'hidden-template',
      title: 'Hidden Template',
      isEnabledInPopup: false,
    };

    const groups = groupTemplatesByPopupVisibility([DEFAULT_PROMPT_TEMPLATES[0], hiddenTemplate]);

    expect(groups).toEqual([
      {
        key: 'shown',
        title: 'Shown in popup',
        templates: [DEFAULT_PROMPT_TEMPLATES[0]],
      },
      {
        key: 'hidden',
        title: 'Hidden from popup',
        templates: [hiddenTemplate],
      },
    ]);
  });
});

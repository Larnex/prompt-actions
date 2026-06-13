import { describe, expect, it } from 'vitest';

declare const process: { cwd: () => string };
declare function require(moduleName: string): {
  readFileSync?: (path: string, encoding: string) => string;
  join?: (...segments: string[]) => string;
};

const { readFileSync } = require('node:fs');
const { join } = require('node:path');

if (!readFileSync || !join) {
  throw new Error('Node file helpers are unavailable.');
}

const templatesScreenSource = readFileSync(
  join(process.cwd(), 'src/features/templates/TemplatesScreen.tsx'),
  'utf8',
);
const templateEditorSource = readFileSync(
  join(process.cwd(), 'src/features/templates/TemplateEditor.tsx'),
  'utf8',
);

describe('full-screen template editor flow', () => {
  it('shows the editor as its own screen instead of an inline panel above the template list', () => {
    expect(templatesScreenSource).toContain('testID="template-editor-screen"');
    expect(templatesScreenSource).toContain('return renderTemplateEditorScreen(templateEditorState);');
    expect(templatesScreenSource).not.toContain('styles.editorPanel');
  });

  it('keeps the editor scoped to title, prompt body, and popup visibility fields', () => {
    expect(templateEditorSource).toContain('accessibilityLabel="Template title"');
    expect(templateEditorSource).toContain('accessibilityLabel="Template body"');
    expect(templateEditorSource).toContain('testID="template-editor-popup-toggle"');
    expect(templateEditorSource).not.toContain('Favorite');
    expect(templateEditorSource).not.toContain('Category');
  });
});

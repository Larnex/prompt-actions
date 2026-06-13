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

const appSource = readFileSync(join(process.cwd(), 'App.tsx'), 'utf8');
const templateManagementListSource = readFileSync(
  join(process.cwd(), 'src/features/templates/TemplateManagementList.tsx'),
  'utf8',
);

describe('Templates home app shell', () => {
  it('opens directly to Templates without bottom-tab or standalone Settings navigation', () => {
    expect(appSource).toContain('<TemplatesScreen contentContainerStyle={contentContainerStyle} />');
    expect(appSource).not.toContain('createBottomTabNavigator');
    expect(appSource).not.toContain('NavigationContainer');
    expect(appSource).not.toContain('SettingsSection');
  });

  it('exposes reset bundled defaults from the Templates overflow menu instead of a Settings screen', () => {
    expect(templateManagementListSource).toContain('testID="template-management-overflow-menu-button"');
    expect(templateManagementListSource).toContain('accessibilityLabel="Templates menu"');
    expect(templateManagementListSource).toContain('testID="template-management-reset-defaults-menu-item"');
    expect(templateManagementListSource).toContain('Reset bundled defaults');
    expect(templateManagementListSource).toContain('Custom templates will be kept');
    expect(templateManagementListSource).not.toContain('testID="template-management-reset-defaults-button"');
  });
});

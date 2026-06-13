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

describe('Templates home app shell', () => {
  it('opens directly to Templates without bottom-tab or standalone Settings navigation', () => {
    expect(appSource).toContain('<TemplatesScreen contentContainerStyle={contentContainerStyle} />');
    expect(appSource).not.toContain('createBottomTabNavigator');
    expect(appSource).not.toContain('NavigationContainer');
    expect(appSource).not.toContain('SettingsSection');
  });
});

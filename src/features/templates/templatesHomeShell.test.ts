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
const settingsScreenSource = readFileSync(
  join(process.cwd(), 'src/features/settings/SettingsScreen.tsx'),
  'utf8',
);
const templateManagementListSource = readFileSync(
  join(process.cwd(), 'src/features/templates/TemplateManagementList.tsx'),
  'utf8',
);
const templatesScreenSource = readFileSync(
  join(process.cwd(), 'src/features/templates/TemplatesScreen.tsx'),
  'utf8',
);

describe('Templates home app shell', () => {
  it('opens directly to Templates without bottom-tab navigation', () => {
    expect(appSource).toContain("useState<ManagementScreen>('templates')");
    expect(appSource).toContain('<TemplatesScreen contentContainerStyle={contentContainerStyle} onOpenSettings={openSettings} />');
    expect(appSource).not.toContain('createBottomTabNavigator');
    expect(appSource).not.toContain('NavigationContainer');
  });

  it('uses local state for subtle horizontal slide-and-fade management transitions', () => {
    expect(appSource).toContain('<ManagementScreenTransition direction={transitionDirection} screenKey={managementScreen}>');
    expect(templatesScreenSource).toContain('<ManagementScreenTransition direction="forward"');
    expect(templatesScreenSource).toContain('<ManagementScreenTransition direction="back" screenKey="templates-home">');
  });

  it('exposes Settings and reset bundled defaults from the Templates overflow menu', () => {
    expect(templateManagementListSource).toContain('testID="template-management-overflow-menu-button"');
    expect(templateManagementListSource).toContain('accessibilityLabel="Templates menu"');
    expect(templateManagementListSource).toContain('testID="template-management-settings-menu-item"');
    expect(templateManagementListSource).toContain('Settings');
    expect(templateManagementListSource).toContain('testID="template-management-reset-defaults-menu-item"');
    expect(templateManagementListSource).toContain('Reset bundled defaults');
    expect(templateManagementListSource).toContain('Custom templates will be kept');
    expect(templateManagementListSource).not.toContain('testID="template-management-reset-defaults-button"');
  });

  it('opens Settings as a secondary local-first shell with AI handoff target visibility controls', () => {
    expect(appSource).toContain('<SettingsScreen contentContainerStyle={contentContainerStyle} onBack={returnToTemplates} />');
    expect(settingsScreenSource).toContain('testID="settings-back-button"');
    expect(settingsScreenSource).toContain('Local-first');
    expect(settingsScreenSource).toContain('Recovery');
    expect(settingsScreenSource).toContain('DEFAULT_AI_HANDOFF_TARGET_SETTINGS');
    expect(settingsScreenSource).toContain('testID="settings-ai-handoff-targets-card"');
    expect(settingsScreenSource).toContain('accessibilityRole="switch"');
    expect(settingsScreenSource).toContain('Not installed');
    expect(settingsScreenSource).toContain('setAiHandoffTargetEnabled');
  });

  it('renders template popup visibility as a switch rather than an external app action', () => {
    expect(templateManagementListSource).toContain('accessibilityRole="switch"');
    expect(templateManagementListSource).toContain('accessibilityState={{ checked: template.isEnabledInPopup }}');
    expect(templateManagementListSource).toContain('popupToggleThumb');
    expect(templateManagementListSource).not.toContain('name="open-in-new"');
  });
});

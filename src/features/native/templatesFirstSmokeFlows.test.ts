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

const readRepoFile = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const expectContentToInclude = (content: string, expectedValues: string[]) => {
  for (const expectedValue of expectedValues) {
    expect(content).toContain(expectedValue);
  }
};

const managementSmokeFlow = readRepoFile('e2e/maestro/management-ui-cleanup.yaml');
const nativeHappyFlow = readRepoFile('e2e/maestro/process-text-happy.yaml');
const nativeLongFlow = readRepoFile('e2e/maestro/process-text-long.yaml');
const nativePolishFlow = readRepoFile('e2e/maestro/native-popup-m16-polish.yaml');
const nativeExtraLongFlow = readRepoFile('e2e/maestro/native-popup-extra-long-actions.yaml');
const releaseReadinessScript = readRepoFile('scripts/release-readiness-check.sh');
const e2eReadme = readRepoFile('e2e/maestro/README.md');
const nativeStrings = readRepoFile('android/app/src/main/res/values/strings.xml');

const nativeGeneratedPromptFlows = [nativeHappyFlow, nativeLongFlow, nativePolishFlow, nativeExtraLongFlow];
const nativeGeneratedPromptContract = [
  'Choose a template',
  'Generated prompt',
  'Choose a handoff target',
  'Copy prompt',
  'Share',
  'assertNotVisible: "Save"',
];
const noInstalledAiAppsMessage = 'No installed AI apps detected. Use Copy prompt or Share.';

describe('templates-first smoke flow contracts', () => {
  it('keeps the React Native smoke flow on Templates home without History or standalone Settings navigation', () => {
    expectContentToInclude(managementSmokeFlow, [
      'id: "template-management-root"',
      'Search templates',
      'id: "template-management-overflow-menu-button"',
      'id: "template-management-reset-defaults-menu-item"',
      'assertNotVisible: "History"',
      'assertNotVisible: "Settings"',
    ]);
    expect(e2eReadme).toContain('Templates home');
    expect(e2eReadme).not.toContain('Templates/Settings tabs');
    expect(e2eReadme).not.toContain('React Native settings section');
  });

  it('keeps native selected-text smokes on template selection and generated-prompt preview actions', () => {
    for (const flow of nativeGeneratedPromptFlows) {
      expectContentToInclude(flow, nativeGeneratedPromptContract);
    }

    expect(nativeHappyFlow).toContain('assertNotVisible: "Saved"');
  });

  it('keeps the no-installed-AI-apps fallback documented without making native smokes device-dependent', () => {
    expect(nativeStrings).toContain(noInstalledAiAppsMessage);
    expect(e2eReadme).toContain(
      'installed functional AI targets may appear, a no-installed-AI-apps message appears when none are detected'
    );
    expect(nativeHappyFlow).not.toContain(noInstalledAiAppsMessage);
  });

  it('makes release readiness distinguish automation from manual source-app and AI-app handoff validation', () => {
    expectContentToInclude(releaseReadinessScript, [
      'Automated checks this script can run:',
      'Manual Android/source-app checks this script does not run:',
      'ChatGPT handoff payload, if ChatGPT is installed',
      'Claude handoff payload, if Claude is installed',
      'Gemini handoff payload, if Gemini is installed',
      'automated checks from manual Android/source-app validation',
    ]);
  });
});

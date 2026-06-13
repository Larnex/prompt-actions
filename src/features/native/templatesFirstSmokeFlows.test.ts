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

const managementSmokeFlow = readRepoFile('e2e/maestro/management-ui-cleanup.yaml');
const nativeHappyFlow = readRepoFile('e2e/maestro/process-text-happy.yaml');
const nativeLongFlow = readRepoFile('e2e/maestro/process-text-long.yaml');
const nativePolishFlow = readRepoFile('e2e/maestro/native-popup-m16-polish.yaml');
const nativeExtraLongFlow = readRepoFile('e2e/maestro/native-popup-extra-long-actions.yaml');
const releaseReadinessScript = readRepoFile('scripts/release-readiness-check.sh');
const e2eReadme = readRepoFile('e2e/maestro/README.md');

const nativeGeneratedPromptFlows = [nativeHappyFlow, nativeLongFlow, nativePolishFlow, nativeExtraLongFlow];

describe('templates-first smoke flow contracts', () => {
  it('keeps the React Native smoke flow on Templates home without History or standalone Settings navigation', () => {
    expect(managementSmokeFlow).toContain('id: "template-management-root"');
    expect(managementSmokeFlow).toContain('Search templates');
    expect(managementSmokeFlow).toContain('id: "template-management-reset-defaults-button"');
    expect(managementSmokeFlow).toContain('assertNotVisible: "History"');
    expect(managementSmokeFlow).toContain('assertNotVisible: "Settings"');
    expect(e2eReadme).toContain('Templates home');
    expect(e2eReadme).not.toContain('Templates/Settings tabs');
    expect(e2eReadme).not.toContain('React Native settings section');
  });

  it('keeps native selected-text smokes on template selection and generated-prompt preview actions', () => {
    for (const flow of nativeGeneratedPromptFlows) {
      expect(flow).toContain('Choose a template');
      expect(flow).toContain('Generated prompt');
      expect(flow).toContain('Choose a handoff target');
      expect(flow).toContain('Copy prompt');
      expect(flow).toContain('Share');
      expect(flow).toContain('assertNotVisible: "Save"');
    }

    expect(nativeHappyFlow).toContain('No installed AI apps detected. Use Copy prompt or Share.');
    expect(nativeHappyFlow).toContain('assertNotVisible: "Saved"');
  });

  it('makes release readiness distinguish automation from manual source-app and AI-app handoff validation', () => {
    expect(releaseReadinessScript).toContain('Automated checks this script can run:');
    expect(releaseReadinessScript).toContain('Manual Android/source-app checks this script does not run:');
    expect(releaseReadinessScript).toContain('ChatGPT handoff payload, if ChatGPT is installed');
    expect(releaseReadinessScript).toContain('Claude handoff payload, if Claude is installed');
    expect(releaseReadinessScript).toContain('Gemini handoff payload, if Gemini is installed');
    expect(releaseReadinessScript).toContain('automated checks from manual Android/source-app validation');
  });
});

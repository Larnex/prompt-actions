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

const pluginSource = readFileSync(join(process.cwd(), 'plugins/withPromptActionsAndroid.js'), 'utf8');
const aiTargetDetectorSource = readFileSync(join(process.cwd(), 'plugins/android/AiTargetDetector.kt'), 'utf8');
const processTextPopupSource = readFileSync(join(process.cwd(), 'plugins/android/ProcessTextPopupActivity.kt'), 'utf8');

describe('native AI handoff targets', () => {
  it('registers Claude as an installed functional Android handoff target', () => {
    expect(pluginSource).toContain("'com.anthropic.claude'");
    expect(pluginSource).toContain('process_text_handoff_claude_action');
    expect(aiTargetDetectorSource).toContain('CLAUDE');
    expect(aiTargetDetectorSource).toContain('com.anthropic.claude');
    expect(aiTargetDetectorSource).toContain('AiTarget(AiTargetId.CLAUDE, CLAUDE)');
  });

  it('shows Claude only from generated-prompt state while preserving universal Copy and Share actions', () => {
    expect(processTextPopupSource).toContain('handOffToClaude(currentGeneratedPrompt)');
    expect(processTextPopupSource).toContain('detectedAiTargets.contains(AiTargetId.CLAUDE)');
    expect(processTextPopupSource).toContain('claudeRow.visibility = View.GONE');
    expect(processTextPopupSource).toContain('copyGeneratedPrompt(currentGeneratedPrompt)');
    expect(processTextPopupSource).toContain('shareGeneratedPrompt(currentGeneratedPrompt)');
  });

  it('hands off to Claude through explicit copy/share/open fallback without auto-submit automation', () => {
    expect(processTextPopupSource).toContain('private fun handOffToClaude(generatedPrompt: String?)');
    expect(processTextPopupSource).toContain('packageName = AiTargetPackages.CLAUDE');
    expect(processTextPopupSource).toContain('shareToAiTarget(generatedPrompt, aiHandoffTarget.packageName)');
    expect(processTextPopupSource).toContain('openAiTarget(aiHandoffTarget.packageName)');
    expect(processTextPopupSource).toContain('R.string.process_text_claude_copied_direct_feedback');
    expect(processTextPopupSource).not.toContain('ACTION_SENDTO');
    expect(processTextPopupSource).not.toContain('autoSubmit');
  });
});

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

const nativeSourceDirectory = 'android/app/src/main/java/com/promptactions/app';
const readNativeFile = (relativePath: string): string => readFileSync(join(process.cwd(), relativePath), 'utf8');

const manifestSource = readNativeFile('android/app/src/main/AndroidManifest.xml');
const stringsSource = readNativeFile('android/app/src/main/res/values/strings.xml');
const mainApplicationSource = readNativeFile(`${nativeSourceDirectory}/MainApplication.kt`);
const aiTargetDetectorSource = readNativeFile(`${nativeSourceDirectory}/AiTargetDetector.kt`);
const processTextPopupSource = readNativeFile(`${nativeSourceDirectory}/ProcessTextPopupActivity.kt`);
const sharedAiHandoffSettingsSource = readNativeFile(`${nativeSourceDirectory}/SharedAiHandoffSettingsStorage.kt`);

describe('native AI handoff targets', () => {
  it('registers Claude and Gemini as installed functional Android handoff targets', () => {
    expect(mainApplicationSource).toContain('PromptActionsPackage()');
    expect(manifestSource).toContain('android:name="com.anthropic.claude"');
    expect(manifestSource).toContain('android:name="com.google.android.apps.bard"');
    expect(stringsSource).toContain('name="process_text_handoff_claude_action"');
    expect(stringsSource).toContain('name="process_text_handoff_gemini_action"');
    expect(aiTargetDetectorSource).toContain('CLAUDE');
    expect(aiTargetDetectorSource).toContain('GEMINI');
    expect(aiTargetDetectorSource).toContain('com.anthropic.claude');
    expect(aiTargetDetectorSource).toContain('com.google.android.apps.bard');
    expect(aiTargetDetectorSource).toContain('AiTarget(AiTargetId.CLAUDE, CLAUDE)');
    expect(aiTargetDetectorSource).toContain('AiTarget(AiTargetId.GEMINI, GEMINI)');
  });

  it('shows Claude and Gemini only from generated-prompt state while preserving universal Copy and Share actions', () => {
    expect(processTextPopupSource).toContain('id = AiTargetId.CLAUDE');
    expect(processTextPopupSource).toContain('id = AiTargetId.GEMINI');
    expect(processTextPopupSource).toContain('SharedAiHandoffSettingsStorage(this).loadVisibleAiTargetIds(detectedAiTargets)');
    expect(sharedAiHandoffSettingsSource).toContain('return detectedTargetIds.intersect(enabledTargetIds)');
    expect(processTextPopupSource).toContain('aiTargetRows.forEach { (targetId, row) ->');
    expect(processTextPopupSource).toContain('row.visibility = if (singletonAiTarget == null && visibleAiTargetIds.contains(targetId)) View.VISIBLE else View.GONE');
    expect(processTextPopupSource).toContain('singletonAiTargetButton.visibility = if (singletonAiTarget == null) View.GONE else View.VISIBLE');
    expect(processTextPopupSource).toContain('copyGeneratedPrompt(currentGeneratedPrompt)');
    expect(processTextPopupSource).toContain('shareGeneratedPrompt(currentGeneratedPrompt)');
  });

  it('fails safe to Copy and Share when AI handoff settings are unreadable', () => {
    expect(sharedAiHandoffSettingsSource).toContain('const val tableName = "ai_handoff_targets"');
    expect(sharedAiHandoffSettingsSource).toContain('const val isEnabledColumn = "is_enabled"');
    expect(sharedAiHandoffSettingsSource).toContain('AiHandoffSettingsLoadResult.Unavailable');
    expect(sharedAiHandoffSettingsSource).toContain('AiHandoffSettingsLoadResult.Unavailable -> emptySet()');
    expect(processTextPopupSource).toContain('noAiTargetsMessage.visibility = if (visibleAiTargets.isEmpty()) View.VISIBLE else View.GONE');
    expect(processTextPopupSource).toContain('bottomActionBar.visibility = View.VISIBLE');
  });

  it('hands off to Claude and Gemini through explicit copy/share/open fallback without auto-submit automation', () => {
    expect(processTextPopupSource).toContain('handOffToAiTarget(currentGeneratedPrompt, target.handoffTarget)');
    expect(processTextPopupSource).toContain('packageName = AiTargetPackages.CLAUDE');
    expect(processTextPopupSource).toContain('packageName = AiTargetPackages.GEMINI');
    expect(processTextPopupSource).toContain('shareToAiTarget(generatedPrompt, aiHandoffTarget.packageName)');
    expect(processTextPopupSource).toContain('openAiTarget(aiHandoffTarget.packageName)');
    expect(processTextPopupSource).toContain('R.string.process_text_claude_copied_direct_feedback');
    expect(processTextPopupSource).toContain('R.string.process_text_gemini_copied_direct_feedback');
    expect(processTextPopupSource).not.toContain('ACTION_SENDTO');
    expect(processTextPopupSource).not.toContain('autoSubmit');
  });
});

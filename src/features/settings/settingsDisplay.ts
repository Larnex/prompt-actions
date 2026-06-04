import type { AiHandoffTargetSetting } from '../storage';

export function getSettingsSummary(historyEnabled: boolean, targets: AiHandoffTargetSetting[]): string {
  const enabledTargetCount = targets.filter((target) => target.isEnabled).length;
  const targetText = enabledTargetCount === 1 ? '1 AI target enabled' : `${enabledTargetCount} AI targets enabled`;

  return `${historyEnabled ? 'History saving on' : 'History saving off'} · ${targetText}.`;
}

export function getAiTargetStatusLabel(target: AiHandoffTargetSetting): string {
  return target.isEnabled ? 'Enabled' : 'Disabled';
}

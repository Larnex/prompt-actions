import type { AiHandoffTargetSetting } from '../storage';

export function getSettingsSummary(targets: AiHandoffTargetSetting[]): string {
  const enabledTargetCount = targets.filter((target) => target.isEnabled).length;
  return enabledTargetCount === 1 ? '1 AI target enabled.' : `${enabledTargetCount} AI targets enabled.`;
}

export function getAiTargetStatusLabel(target: AiHandoffTargetSetting): string {
  return target.isEnabled ? 'Enabled' : 'Disabled';
}

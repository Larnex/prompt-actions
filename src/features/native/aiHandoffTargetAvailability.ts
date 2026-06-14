import { NativeModules, Platform } from 'react-native';

import { DEFAULT_AI_HANDOFF_TARGET_SETTINGS, type AiHandoffTargetId } from '../storage';

const SUPPORTED_TARGET_IDS = new Set<string>(
  DEFAULT_AI_HANDOFF_TARGET_SETTINGS.map((target) => target.id),
);

type PromptActionsAiTargetsModule = {
  detectAvailableTargetIds?: () => Promise<string[]>;
};

export type AiHandoffTargetAvailability = Record<AiHandoffTargetId, boolean>;

export const DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY: AiHandoffTargetAvailability = {
  chatgpt: false,
  claude: false,
  gemini: false,
};

export async function detectAiHandoffTargetAvailability(): Promise<AiHandoffTargetAvailability> {
  if (Platform.OS !== 'android') {
    return DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY;
  }

  const module = NativeModules.PromptActionsAiTargets as PromptActionsAiTargetsModule | undefined;

  if (typeof module?.detectAvailableTargetIds !== 'function') {
    return DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY;
  }

  try {
    const availableTargetIds = await module.detectAvailableTargetIds();
    return createAvailabilityFromTargetIds(availableTargetIds);
  } catch {
    return DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY;
  }
}

function createAvailabilityFromTargetIds(targetIds: string[]): AiHandoffTargetAvailability {
  const availability = { ...DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY };

  for (const targetId of targetIds) {
    if (isSupportedAiHandoffTargetId(targetId)) {
      availability[targetId] = true;
    }
  }

  return availability;
}

function isSupportedAiHandoffTargetId(targetId: string): targetId is AiHandoffTargetId {
  return SUPPORTED_TARGET_IDS.has(targetId);
}

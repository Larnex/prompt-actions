import { NativeModules, Platform } from 'react-native';

import { DEFAULT_AI_HANDOFF_TARGET_SETTINGS, type AiHandoffTargetId } from '../storage';

const supportedTargetIds = new Set<AiHandoffTargetId>(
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
    return availableTargetIds.reduce<AiHandoffTargetAvailability>(
      (availability, targetId) => {
        if (supportedTargetIds.has(targetId as AiHandoffTargetId)) {
          availability[targetId as AiHandoffTargetId] = true;
        }

        return availability;
      },
      { ...DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY },
    );
  } catch {
    return DEFAULT_AI_HANDOFF_TARGET_AVAILABILITY;
  }
}

import { DeviceEventEmitter, NativeModules, type EmitterSubscription } from 'react-native';

import type { AndroidProcessTextHandoff } from './processTextHandoff';

type NativeProcessTextHandoffPayload = {
  selectedText?: unknown;
  isReadOnly?: unknown;
  receivedAt?: unknown;
  source?: unknown;
};

type NativeProcessTextHandoffModule = {
  getInitialHandoff: () => Promise<NativeProcessTextHandoffPayload | null>;
};

const PROCESS_TEXT_EVENT_NAME = 'ProcessTextHandoffReceived';

const processTextNativeModule = NativeModules.ProcessTextHandoff as
  | NativeProcessTextHandoffModule
  | undefined;

export async function getInitialProcessTextHandoff(): Promise<AndroidProcessTextHandoff | null> {
  if (!processTextNativeModule) {
    return null;
  }

  const payload = await processTextNativeModule.getInitialHandoff();
  return parseNativeProcessTextHandoff(payload);
}

export function subscribeToProcessTextHandoffs(
  onHandoff: (handoff: AndroidProcessTextHandoff) => void,
): EmitterSubscription {
  return DeviceEventEmitter.addListener(
    PROCESS_TEXT_EVENT_NAME,
    (payload: NativeProcessTextHandoffPayload) => {
      const handoff = parseNativeProcessTextHandoff(payload);
      if (handoff) {
        onHandoff(handoff);
      }
    },
  );
}

function parseNativeProcessTextHandoff(
  payload: NativeProcessTextHandoffPayload | null | undefined,
): AndroidProcessTextHandoff | null {
  if (!payload) {
    return null;
  }

  if (
    typeof payload.selectedText !== 'string' ||
    typeof payload.isReadOnly !== 'boolean' ||
    typeof payload.receivedAt !== 'string' ||
    payload.source !== 'android-process-text'
  ) {
    return null;
  }

  return {
    selectedText: payload.selectedText,
    isReadOnly: payload.isReadOnly,
    receivedAt: payload.receivedAt,
    source: 'android-process-text',
  };
}

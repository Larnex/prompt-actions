package com.promptactions.app

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableNativeArray

class PromptActionsAiTargetsModule(
  reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {
  override fun getName(): String = "PromptActionsAiTargets"

  @ReactMethod
  fun detectAvailableTargetIds(promise: Promise) {
    try {
      val availableTargetIds = AiTargetDetector(reactApplicationContext.packageManager)
        .detectAvailableAiTargets()
        .map { aiTargetId -> aiTargetId.toSettingsId() }

      val result = WritableNativeArray()
      availableTargetIds.forEach(result::pushString)
      promise.resolve(result)
    } catch (error: RuntimeException) {
      promise.reject("PROMPT_ACTIONS_AI_TARGET_DETECTION_FAILED", error)
    }
  }
}

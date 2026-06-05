package com.promptactions.app

import android.content.Intent
import android.content.pm.PackageManager

internal enum class AiTargetId {
  CHATGPT,
  CLAUDE,
  GEMINI
}

internal object AiTargetPackages {
  const val CHATGPT = "com.openai.chatgpt"
  private const val CLAUDE = "com.anthropic.claude"
  private const val GEMINI = "com.google.android.apps.bard"

  val supportedTargets = listOf(
    AiTarget(AiTargetId.CHATGPT, CHATGPT),
    AiTarget(AiTargetId.CLAUDE, CLAUDE),
    AiTarget(AiTargetId.GEMINI, GEMINI)
  )
}

internal data class AiTarget(
  val id: AiTargetId,
  val packageName: String
)

internal class AiTargetDetector(
  private val packageManager: PackageManager
) {
  fun detectAvailableAiTargets(enabledTargetIds: Set<AiTargetId>? = null): Set<AiTargetId> {
    return AiTargetPackages.supportedTargets
      .filter { aiTarget -> enabledTargetIds?.contains(aiTarget.id) ?: true }
      .filter { aiTarget -> isAiTargetAvailable(aiTarget) }
      .map { aiTarget -> aiTarget.id }
      .toSet()
  }

  private fun isAiTargetAvailable(aiTarget: AiTarget): Boolean {
    return canLaunchPackage(aiTarget.packageName) || canShareToPackage(aiTarget.packageName)
  }

  private fun canLaunchPackage(packageName: String): Boolean {
    return packageManager.getLaunchIntentForPackage(packageName) != null
  }

  private fun canShareToPackage(packageName: String): Boolean {
    val shareIntent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      setPackage(packageName)
    }

    return shareIntent.resolveActivity(packageManager) != null
  }
}

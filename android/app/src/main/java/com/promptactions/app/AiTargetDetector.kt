package com.promptactions.app

import android.content.Intent
import android.content.pm.PackageManager

internal enum class AiTargetId {
  CHATGPT,
  CLAUDE
}

internal object AiTargetPackages {
  const val CHATGPT = "com.openai.chatgpt"
  const val CLAUDE = "com.anthropic.claude"

  val functionalTargets = listOf(
    AiTarget(AiTargetId.CHATGPT, CHATGPT),
    AiTarget(AiTargetId.CLAUDE, CLAUDE)
  )
}

internal data class AiTarget(
  val id: AiTargetId,
  val packageName: String
)

internal class AiTargetDetector(
  private val packageManager: PackageManager
) {
  fun detectAvailableAiTargets(): Set<AiTargetId> {
    return AiTargetPackages.functionalTargets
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

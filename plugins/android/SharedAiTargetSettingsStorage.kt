package com.promptactions.app

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File

internal class SharedAiTargetSettingsStorage(
  context: Context
) {
  private val databaseFile = File(File(context.filesDir, EXPO_SQLITE_DIRECTORY_NAME), DATABASE_NAME)

  fun getEnabledAiTargetsOrNull(): Set<AiTargetId>? {
    if (!databaseFile.isFile) {
      return null
    }

    return try {
      SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { database ->
        if (!database.hasAiHandoffTargetsTable()) {
          return null
        }

        database.queryEnabledAiTargetsOrNull()
      }
    } catch (_: RuntimeException) {
      null
    }
  }

  private fun SQLiteDatabase.hasAiHandoffTargetsTable(): Boolean {
    rawQuery(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1",
      arrayOf(AI_HANDOFF_TARGETS_TABLE_NAME)
    ).use { cursor ->
      return cursor.moveToFirst()
    }
  }

  private fun SQLiteDatabase.queryEnabledAiTargetsOrNull(): Set<AiTargetId>? {
    rawQuery(
      """
      SELECT id, is_enabled
      FROM $AI_HANDOFF_TARGETS_TABLE_NAME
      ORDER BY sort_order ASC, id COLLATE NOCASE ASC
      """.trimIndent(),
      null
    ).use { cursor ->
      val idIndex = cursor.getColumnIndex("id")
      val isEnabledIndex = cursor.getColumnIndex("is_enabled")

      if (idIndex < 0 || isEnabledIndex < 0) {
        return null
      }

      val enabledTargetIds = mutableSetOf<AiTargetId>()
      var knownTargetRows = 0

      while (cursor.moveToNext()) {
        val setting = cursor.readAiTargetSettingOrNull(idIndex, isEnabledIndex) ?: continue
        knownTargetRows += 1

        if (setting.isEnabled) {
          enabledTargetIds.add(setting.targetId)
        }
      }

      if (knownTargetRows == 0) {
        return null
      }

      return enabledTargetIds
    }
  }

  private fun android.database.Cursor.readAiTargetSettingOrNull(
    idIndex: Int,
    isEnabledIndex: Int
  ): AiTargetSetting? {
    return try {
      val targetId = getString(idIndex).toAiTargetIdOrNull() ?: return null
      val isEnabled = getString(isEnabledIndex).toEnabledFlagOrNull() ?: return null
      AiTargetSetting(targetId = targetId, isEnabled = isEnabled)
    } catch (_: RuntimeException) {
      null
    }
  }

  private data class AiTargetSetting(
    val targetId: AiTargetId,
    val isEnabled: Boolean
  )

  private fun String?.toAiTargetIdOrNull(): AiTargetId? {
    return when (this?.trim()) {
      "chatgpt" -> AiTargetId.CHATGPT
      "claude" -> AiTargetId.CLAUDE
      "gemini" -> AiTargetId.GEMINI
      else -> null
    }
  }

  private fun String?.toEnabledFlagOrNull(): Boolean? {
    return when (this?.trim()) {
      "1" -> true
      "0" -> false
      else -> null
    }
  }

  private companion object {
    private const val EXPO_SQLITE_DIRECTORY_NAME = "SQLite"
    private const val DATABASE_NAME = "prompt-actions.db"
    private const val AI_HANDOFF_TARGETS_TABLE_NAME = "ai_handoff_targets"
  }
}

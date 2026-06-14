package com.promptactions.app

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File

internal object NativeAiHandoffSettingsContract {
  const val tableName = "ai_handoff_targets"
  const val idColumn = "id"
  const val isEnabledColumn = "is_enabled"
  val requiredColumns: Set<String> = setOf(idColumn, isEnabledColumn)
}

internal sealed interface AiHandoffSettingsLoadResult {
  data class Available(val enabledTargetIds: Set<AiTargetId>) : AiHandoffSettingsLoadResult
  data object BootstrapDefaults : AiHandoffSettingsLoadResult
  data object Unavailable : AiHandoffSettingsLoadResult
}

internal class SharedAiHandoffSettingsStorage(
  context: Context
) {
  private val databaseFile = File(
    File(context.filesDir, NativePopupTemplateContract.expoSqliteDirectoryName),
    NativePopupTemplateContract.databaseName
  )

  fun loadVisibleAiTargetIds(detectedTargetIds: Set<AiTargetId>): Set<AiTargetId> {
    val enabledTargetIds = when (val loadResult = loadEnabledAiTargetIds()) {
      is AiHandoffSettingsLoadResult.Available -> loadResult.enabledTargetIds
      AiHandoffSettingsLoadResult.BootstrapDefaults -> AiTargetPackages.functionalTargets
        .map { target -> target.id }
        .toSet()
      AiHandoffSettingsLoadResult.Unavailable -> emptySet()
    }

    return detectedTargetIds.intersect(enabledTargetIds)
  }

  private fun loadEnabledAiTargetIds(): AiHandoffSettingsLoadResult {
    if (!databaseFile.isFile) {
      return AiHandoffSettingsLoadResult.BootstrapDefaults
    }

    return try {
      SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { database ->
        if (!database.hasAiHandoffTargetsTable()) {
          return AiHandoffSettingsLoadResult.BootstrapDefaults
        }

        if (database.getMissingAiHandoffTargetColumns().isNotEmpty()) {
          return AiHandoffSettingsLoadResult.Unavailable
        }

        database.queryEnabledAiTargetIds()
      }
    } catch (_: RuntimeException) {
      AiHandoffSettingsLoadResult.Unavailable
    }
  }

  private fun SQLiteDatabase.hasAiHandoffTargetsTable(): Boolean {
    rawQuery(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1",
      arrayOf(NativeAiHandoffSettingsContract.tableName)
    ).use { cursor ->
      return cursor.moveToFirst()
    }
  }

  private fun SQLiteDatabase.getMissingAiHandoffTargetColumns(): Set<String> {
    rawQuery("PRAGMA table_info(${NativeAiHandoffSettingsContract.tableName})", null).use { cursor ->
      val nameIndex = cursor.getColumnIndex("name")
      if (nameIndex < 0) {
        return NativeAiHandoffSettingsContract.requiredColumns
      }

      val availableColumns = mutableSetOf<String>()
      while (cursor.moveToNext()) {
        cursor.getString(nameIndex)?.let(availableColumns::add)
      }

      return NativeAiHandoffSettingsContract.requiredColumns - availableColumns
    }
  }

  private fun SQLiteDatabase.queryEnabledAiTargetIds(): AiHandoffSettingsLoadResult {
    return try {
      rawQuery(
        """
        SELECT ${NativeAiHandoffSettingsContract.idColumn}
        FROM ${NativeAiHandoffSettingsContract.tableName}
        WHERE ${NativeAiHandoffSettingsContract.isEnabledColumn} = 1
        """.trimIndent(),
        null
      ).use { cursor ->
        val idIndex = cursor.getColumnIndex(NativeAiHandoffSettingsContract.idColumn)
        if (idIndex < 0) {
          return AiHandoffSettingsLoadResult.Unavailable
        }

        val enabledTargetIds = mutableSetOf<AiTargetId>()
        while (cursor.moveToNext()) {
          cursor.getString(idIndex)?.toAiTargetIdOrNull()?.let(enabledTargetIds::add)
        }

        AiHandoffSettingsLoadResult.Available(enabledTargetIds)
      }
    } catch (_: RuntimeException) {
      AiHandoffSettingsLoadResult.Unavailable
    }
  }
}

internal fun String.toAiTargetIdOrNull(): AiTargetId? {
  return when (trim().lowercase()) {
    "chatgpt" -> AiTargetId.CHATGPT
    "claude" -> AiTargetId.CLAUDE
    "gemini" -> AiTargetId.GEMINI
    else -> null
  }
}

internal fun AiTargetId.toSettingsId(): String {
  return when (this) {
    AiTargetId.CHATGPT -> "chatgpt"
    AiTargetId.CLAUDE -> "claude"
    AiTargetId.GEMINI -> "gemini"
  }
}

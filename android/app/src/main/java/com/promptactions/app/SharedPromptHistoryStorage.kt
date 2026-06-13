package com.promptactions.app

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File
import java.util.UUID

internal data class PromptHistorySaveRequest(
  val templateId: String?,
  val templateTitle: String,
  val selectedText: String,
  val generatedPrompt: String,
  val handoffTarget: String? = null
)

internal sealed interface PromptHistorySaveResult {
  data class Saved(val id: String) : PromptHistorySaveResult
  data object InvalidPrompt : PromptHistorySaveResult
  data object Unavailable : PromptHistorySaveResult
}

internal object NativePromptHistoryContract {
  const val tableName = "prompt_history"
  const val idColumn = "id"
  const val templateIdColumn = "template_id"
  const val templateTitleColumn = "template_title"
  const val selectedTextColumn = "selected_text"
  const val generatedPromptColumn = "generated_prompt"
  const val handoffTargetColumn = "handoff_target"
  const val createdAtColumn = "created_at"

  const val createTableSql = """
    CREATE TABLE IF NOT EXISTS prompt_history (
      id TEXT PRIMARY KEY NOT NULL,
      template_id TEXT NULL,
      template_title TEXT NOT NULL,
      selected_text TEXT NOT NULL,
      generated_prompt TEXT NOT NULL,
      handoff_target TEXT NULL,
      created_at TEXT NOT NULL
    )
  """
}

internal class SharedPromptHistoryStorage(
  context: Context
) {
  private val databaseFile = File(
    File(context.filesDir, NativePopupTemplateContract.expoSqliteDirectoryName),
    NativePopupTemplateContract.databaseName
  )

  fun savePromptHistory(request: PromptHistorySaveRequest): PromptHistorySaveResult {
    if (request.selectedText.isBlank() || request.generatedPrompt.isBlank() || request.templateTitle.isBlank()) {
      return PromptHistorySaveResult.InvalidPrompt
    }

    return try {
      databaseFile.parentFile?.mkdirs()
      SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
        database.execSQL(NativePromptHistoryContract.createTableSql)
        val createdAt = java.time.Instant.now().toString()
        val id = "history-$createdAt-${UUID.randomUUID()}"
        val values = ContentValues().apply {
          put(NativePromptHistoryContract.idColumn, id)
          put(NativePromptHistoryContract.templateIdColumn, request.templateId)
          put(NativePromptHistoryContract.templateTitleColumn, request.templateTitle)
          put(NativePromptHistoryContract.selectedTextColumn, request.selectedText)
          put(NativePromptHistoryContract.generatedPromptColumn, request.generatedPrompt)
          put(NativePromptHistoryContract.handoffTargetColumn, request.handoffTarget)
          put(NativePromptHistoryContract.createdAtColumn, createdAt)
        }

        database.insertOrThrow(NativePromptHistoryContract.tableName, null, values)
        PromptHistorySaveResult.Saved(id)
      }
    } catch (_: RuntimeException) {
      PromptHistorySaveResult.Unavailable
    }
  }
}

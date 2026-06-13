package com.promptactions.app

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File

internal data class PopupTemplate(
  val id: String,
  val title: String,
  val body: String
)

internal object NativePopupTemplateContract {
  const val expoSqliteDirectoryName = "SQLite"
  const val databaseName = "prompt-actions.db"
  const val tableName = "prompt_templates"
  const val idColumn = "id"
  const val titleColumn = "title"
  const val bodyColumn = "body"
  const val popupEnabledColumn = "is_enabled_in_popup"
  const val sortOrderColumn = "sort_order"

  val requiredColumns: Set<String> = setOf(
    idColumn,
    titleColumn,
    bodyColumn,
    popupEnabledColumn,
    sortOrderColumn
  )

  val popupProjectionColumns: List<String> = listOf(idColumn, titleColumn, bodyColumn)
  val popupEnabledWhereClause = "$popupEnabledColumn = 1"
  val popupEnabledOrderByClause =
    "$sortOrderColumn ASC, $titleColumn COLLATE NOCASE ASC, $idColumn COLLATE NOCASE ASC"
}

internal sealed interface PopupTemplateLoadResult {
  data class Available(val templates: List<PopupTemplate>) : PopupTemplateLoadResult
  data object BootstrapFallback : PopupTemplateLoadResult
  data class Unavailable(val reason: UnavailableReason) : PopupTemplateLoadResult
}

internal sealed interface UnavailableReason {
  data object DatabaseOpenFailed : UnavailableReason
  data class MissingRequiredColumns(val columns: Set<String>) : UnavailableReason
  data object QueryFailed : UnavailableReason
  data object AllPopupRowsMalformed : UnavailableReason
}

internal class SharedTemplateStorage(
  context: Context
) {
  private val databaseFile = File(
    File(context.filesDir, NativePopupTemplateContract.expoSqliteDirectoryName),
    NativePopupTemplateContract.databaseName
  )

  fun getPopupEnabledTemplates(): List<PopupTemplate> {
    return when (val result = loadPopupEnabledTemplates()) {
      is PopupTemplateLoadResult.Available -> result.templates
      PopupTemplateLoadResult.BootstrapFallback,
      is PopupTemplateLoadResult.Unavailable -> emptyList()
    }
  }

  fun loadPopupEnabledTemplates(): PopupTemplateLoadResult {
    if (!databaseFile.isFile) {
      return PopupTemplateLoadResult.BootstrapFallback
    }

    return try {
      SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { database ->
        if (!database.hasPromptTemplatesTable()) {
          return PopupTemplateLoadResult.BootstrapFallback
        }

        val missingColumns = database.getMissingPromptTemplateColumns()
        if (missingColumns.isNotEmpty()) {
          return PopupTemplateLoadResult.Unavailable(UnavailableReason.MissingRequiredColumns(missingColumns))
        }

        database.queryPopupEnabledTemplates()
      }
    } catch (_: RuntimeException) {
      PopupTemplateLoadResult.Unavailable(UnavailableReason.DatabaseOpenFailed)
    }
  }

  private fun SQLiteDatabase.hasPromptTemplatesTable(): Boolean {
    rawQuery(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1",
      arrayOf(NativePopupTemplateContract.tableName)
    ).use { cursor ->
      return cursor.moveToFirst()
    }
  }

  private fun SQLiteDatabase.getMissingPromptTemplateColumns(): Set<String> {
    rawQuery("PRAGMA table_info(${NativePopupTemplateContract.tableName})", null).use { cursor ->
      val nameIndex = cursor.getColumnIndex("name")
      if (nameIndex < 0) {
        return NativePopupTemplateContract.requiredColumns
      }

      val availableColumns = mutableSetOf<String>()
      while (cursor.moveToNext()) {
        cursor.getString(nameIndex)?.let(availableColumns::add)
      }

      return NativePopupTemplateContract.requiredColumns - availableColumns
    }
  }

  private fun SQLiteDatabase.queryPopupEnabledTemplates(): PopupTemplateLoadResult {
    return try {
      rawQuery(
        """
        SELECT ${NativePopupTemplateContract.popupProjectionColumns.joinToString(", ")}
        FROM ${NativePopupTemplateContract.tableName}
        WHERE ${NativePopupTemplateContract.popupEnabledWhereClause}
        ORDER BY ${NativePopupTemplateContract.popupEnabledOrderByClause}
        """.trimIndent(),
        null
      ).use { cursor ->
        val idIndex = cursor.getColumnIndex(NativePopupTemplateContract.idColumn)
        val titleIndex = cursor.getColumnIndex(NativePopupTemplateContract.titleColumn)
        val bodyIndex = cursor.getColumnIndex(NativePopupTemplateContract.bodyColumn)

        if (idIndex < 0 || titleIndex < 0 || bodyIndex < 0) {
          return PopupTemplateLoadResult.Unavailable(UnavailableReason.QueryFailed)
        }

        var selectedRowCount = 0
        val templates = mutableListOf<PopupTemplate>()

        while (cursor.moveToNext()) {
          selectedRowCount += 1
          val template = cursor.readPopupTemplateOrNull(idIndex, titleIndex, bodyIndex) ?: continue
          templates.add(template)
        }

        if (selectedRowCount > 0 && templates.isEmpty()) {
          PopupTemplateLoadResult.Unavailable(UnavailableReason.AllPopupRowsMalformed)
        } else {
          PopupTemplateLoadResult.Available(templates)
        }
      }
    } catch (_: RuntimeException) {
      PopupTemplateLoadResult.Unavailable(UnavailableReason.QueryFailed)
    }
  }

  private fun android.database.Cursor.readPopupTemplateOrNull(
    idIndex: Int,
    titleIndex: Int,
    bodyIndex: Int
  ): PopupTemplate? {
    return try {
      val id = getString(idIndex)?.trim().orEmpty()
      val title = getString(titleIndex)?.trim().orEmpty()
      val body = getString(bodyIndex).orEmpty()

      if (title.isBlank() || body.isBlank()) {
        null
      } else {
        PopupTemplate(
          id = id.ifBlank { title },
          title = title,
          body = body
        )
      }
    } catch (_: RuntimeException) {
      null
    }
  }
}

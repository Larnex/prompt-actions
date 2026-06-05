package com.promptactions.app

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File

internal data class PopupTemplate(
  val id: String,
  val title: String,
  val body: String
)

internal class SharedTemplateStorage(
  context: Context
) {
  private val databaseFile = File(File(context.filesDir, EXPO_SQLITE_DIRECTORY_NAME), DATABASE_NAME)

  fun getPopupEnabledTemplates(): List<PopupTemplate> {
    if (!databaseFile.isFile) {
      return emptyList()
    }

    return try {
      SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { database ->
        if (!database.hasPromptTemplatesTable()) {
          return emptyList()
        }

        database.queryPopupEnabledTemplates()
      }
    } catch (_: RuntimeException) {
      emptyList()
    }
  }

  private fun SQLiteDatabase.hasPromptTemplatesTable(): Boolean {
    rawQuery(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1",
      arrayOf(PROMPT_TEMPLATES_TABLE_NAME)
    ).use { cursor ->
      return cursor.moveToFirst()
    }
  }

  private fun SQLiteDatabase.queryPopupEnabledTemplates(): List<PopupTemplate> {
    rawQuery(
      """
      SELECT id, title, body
      FROM $PROMPT_TEMPLATES_TABLE_NAME
      WHERE is_enabled_in_popup = 1
      ORDER BY sort_order ASC, title COLLATE NOCASE ASC, id COLLATE NOCASE ASC
      """.trimIndent(),
      null
    ).use { cursor ->
      val idIndex = cursor.getColumnIndex("id")
      val titleIndex = cursor.getColumnIndex("title")
      val bodyIndex = cursor.getColumnIndex("body")

      if (idIndex < 0 || titleIndex < 0 || bodyIndex < 0) {
        return emptyList()
      }

      val templates = mutableListOf<PopupTemplate>()

      while (cursor.moveToNext()) {
        val template = cursor.readPopupTemplateOrNull(idIndex, titleIndex, bodyIndex) ?: continue
        templates.add(template)
      }

      return templates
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

  private companion object {
    private const val EXPO_SQLITE_DIRECTORY_NAME = "SQLite"
    private const val DATABASE_NAME = "prompt-actions.db"
    private const val PROMPT_TEMPLATES_TABLE_NAME = "prompt_templates"
  }
}

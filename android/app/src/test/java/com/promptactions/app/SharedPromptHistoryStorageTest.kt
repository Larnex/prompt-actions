package com.promptactions.app

import android.app.Application
import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import androidx.test.core.app.ApplicationProvider
import java.io.File
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(application = Application::class, sdk = [35])
class SharedPromptHistoryStorageTest {
  private lateinit var context: Context
  private lateinit var databaseFile: File

  @Before
  fun setUp() {
    context = ApplicationProvider.getApplicationContext()
    databaseFile = File(
      File(context.filesDir, NativePopupTemplateContract.expoSqliteDirectoryName),
      NativePopupTemplateContract.databaseName
    )
    databaseFile.parentFile?.mkdirs()
    databaseFile.delete()
  }

  @After
  fun tearDown() {
    databaseFile.delete()
  }

  @Test
  fun savePromptHistoryCreatesTableWhenDatabaseIsMissing() {
    val result = SharedPromptHistoryStorage(context).savePromptHistory(request())

    assertTrue(result is PromptHistorySaveResult.Saved)

    SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { database ->
      database.rawQuery(
        """
        SELECT template_id, template_title, selected_text, generated_prompt, handoff_target
        FROM ${NativePromptHistoryContract.tableName}
        """.trimIndent(),
        null
      ).use { cursor ->
        assertTrue(cursor.moveToFirst())
        assertEquals("template-1", cursor.getString(0))
        assertEquals("Summarize", cursor.getString(1))
        assertEquals("Selected text", cursor.getString(2))
        assertEquals("Summarize: Selected text", cursor.getString(3))
        assertTrue(cursor.isNull(4))
      }
    }
  }

  @Test
  fun savePromptHistoryAppendsToExistingHistoryTable() {
    createPromptHistoryTable()
    insertHistoryRow("history-existing", "Existing prompt")

    val result = SharedPromptHistoryStorage(context).savePromptHistory(request())

    assertTrue(result is PromptHistorySaveResult.Saved)

    SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { database ->
      database.rawQuery("SELECT COUNT(*) FROM ${NativePromptHistoryContract.tableName}", null).use { cursor ->
        assertTrue(cursor.moveToFirst())
        assertEquals(2, cursor.getInt(0))
      }
    }
  }

  @Test
  fun savePromptHistoryRejectsBlankPromptData() {
    val result = SharedPromptHistoryStorage(context).savePromptHistory(
      request(generatedPrompt = " ")
    )

    assertEquals(PromptHistorySaveResult.InvalidPrompt, result)
    assertTrue(!databaseFile.exists())
  }

  private fun request(
    generatedPrompt: String = "Summarize: Selected text"
  ): PromptHistorySaveRequest {
    return PromptHistorySaveRequest(
      templateId = "template-1",
      templateTitle = "Summarize",
      selectedText = "Selected text",
      generatedPrompt = generatedPrompt,
      handoffTarget = null
    )
  }

  private fun createPromptHistoryTable() {
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL(NativePromptHistoryContract.createTableSql)
    }
  }

  private fun insertHistoryRow(id: String, generatedPrompt: String) {
    SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READWRITE).use { database ->
      val values = ContentValues().apply {
        put(NativePromptHistoryContract.idColumn, id)
        put(NativePromptHistoryContract.templateIdColumn, "existing-template")
        put(NativePromptHistoryContract.templateTitleColumn, "Existing")
        put(NativePromptHistoryContract.selectedTextColumn, "Existing selected text")
        put(NativePromptHistoryContract.generatedPromptColumn, generatedPrompt)
        putNull(NativePromptHistoryContract.handoffTargetColumn)
        put(NativePromptHistoryContract.createdAtColumn, "2026-06-04T00:00:00.000Z")
      }
      database.insertOrThrow(NativePromptHistoryContract.tableName, null, values)
    }
  }
}

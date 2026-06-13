package com.promptactions.app

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.database.sqlite.SQLiteDatabase
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.test.core.app.ApplicationProvider
import java.io.File
import org.junit.After
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class ProcessTextPopupActivityTest {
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
  fun bootstrapFallbackShowsBundledFallbackRowsWithoutSavedTemplateNotice() {
    val texts = launchPopupTexts()

    assertTrue(texts.contains("Summarize"))
    assertTrue(texts.contains("Explain in simple terms"))
    assertTrue(texts.contains("Translate"))
    assertFalse(texts.contains("Using bundled templates because saved templates could not be loaded."))
    assertFalse(texts.contains("No popup templates are enabled. Manage templates to add or re-enable templates."))
  }

  @Test
  fun unavailableStorageShowsNoticeBeforeBundledFallbackRows() {
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL(
        """
        CREATE TABLE ${NativePopupTemplateContract.tableName} (
          id TEXT PRIMARY KEY,
          title TEXT,
          body TEXT
        )
        """.trimIndent()
      )
    }

    val texts = launchPopupTexts()
    val noticeText = "Using bundled templates because saved templates could not be loaded."

    assertTrue(texts.contains(noticeText))
    assertTrue(texts.indexOf(noticeText) < texts.indexOf("Summarize"))
    assertTrue(texts.contains("Explain in simple terms"))
    assertTrue(texts.contains("Translate"))
    assertFalse(noticeText.contains("SQLite", ignoreCase = true))
    assertFalse(noticeText.contains("database", ignoreCase = true))
    assertFalse(noticeText.contains("table", ignoreCase = true))
    assertFalse(noticeText.contains("column", ignoreCase = true))
  }

  @Test
  fun availableEmptyStorageShowsEmptyTemplateStateWithoutBundledFallbackRows() {
    createPromptTemplatesTable()
    insertTemplate(id = "hidden", title = "Hidden", body = "Hidden {{selection}}", popupEnabled = false, sortOrder = 1)

    val texts = launchPopupTexts()

    assertTrue(texts.contains("No popup templates are enabled. Manage templates to add or re-enable templates."))
    assertTrue(texts.contains("Manage templates"))
    assertFalse(texts.contains("Summarize"))
    assertFalse(texts.contains("Explain in simple terms"))
    assertFalse(texts.contains("Translate"))
    assertFalse(texts.contains("Using bundled templates because saved templates could not be loaded."))
  }

  private fun launchPopupTexts(): List<String> {
    val intent = Intent(context, ProcessTextPopupActivity::class.java).apply {
      putExtra(Intent.EXTRA_PROCESS_TEXT, "Selected text")
    }

    val activity = Robolectric.buildActivity(ProcessTextPopupActivity::class.java, intent)
      .setup()
      .get()

    return activity.window.decorView.visibleTextValues()
  }

  private fun View.visibleTextValues(): List<String> {
    if (visibility != View.VISIBLE) {
      return emptyList()
    }

    if (this is TextView) {
      return listOf(text.toString())
    }

    if (this !is ViewGroup) {
      return emptyList()
    }

    return (0 until childCount).flatMap { index -> getChildAt(index).visibleTextValues() }
  }

  private fun createPromptTemplatesTable() {
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL(
        """
        CREATE TABLE ${NativePopupTemplateContract.tableName} (
          ${NativePopupTemplateContract.idColumn} TEXT PRIMARY KEY,
          ${NativePopupTemplateContract.titleColumn} TEXT,
          ${NativePopupTemplateContract.bodyColumn} TEXT,
          ${NativePopupTemplateContract.popupEnabledColumn} INTEGER,
          ${NativePopupTemplateContract.sortOrderColumn} INTEGER
        )
        """.trimIndent()
      )
    }
  }

  private fun insertTemplate(
    id: String,
    title: String?,
    body: String?,
    popupEnabled: Boolean,
    sortOrder: Int
  ) {
    SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READWRITE).use { database ->
      val values = ContentValues().apply {
        put(NativePopupTemplateContract.idColumn, id)
        put(NativePopupTemplateContract.titleColumn, title)
        put(NativePopupTemplateContract.bodyColumn, body)
        put(NativePopupTemplateContract.popupEnabledColumn, if (popupEnabled) 1 else 0)
        put(NativePopupTemplateContract.sortOrderColumn, sortOrder)
      }
      database.insertOrThrow(NativePopupTemplateContract.tableName, null, values)
    }
  }
}

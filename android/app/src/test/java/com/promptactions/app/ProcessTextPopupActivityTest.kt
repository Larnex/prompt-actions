package com.promptactions.app

import android.app.Application
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.database.sqlite.SQLiteDatabase
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import androidx.test.core.app.ApplicationProvider
import java.io.File
import org.junit.After
import org.junit.Assert.assertFalse
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(application = Application::class, sdk = [35])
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

    assertBundledTemplateTitlesVisible(texts)
    assertStorageUnavailableNoticeHidden(texts)
    assertEmptyTemplateStateHidden(texts)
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
    val noticeText = string(R.string.process_text_template_storage_unavailable_notice)
    val firstBundledTemplateTitle = DefaultPopupTemplates.templates.first().title

    assertStorageUnavailableNoticeVisible(texts)
    assertTrue(texts.indexOf(noticeText) < texts.indexOf(firstBundledTemplateTitle))
    assertBundledTemplateTitlesVisible(texts)
    assertFalse(noticeText.contains("SQLite", ignoreCase = true))
    assertFalse(noticeText.contains("database", ignoreCase = true))
    assertFalse(noticeText.contains("table", ignoreCase = true))
    assertFalse(noticeText.contains("column", ignoreCase = true))
  }

  @Test
  fun malformedPopupRowsShowUnavailableNoticeWithBundledFallbackRows() {
    createPromptTemplatesTable()
    insertTemplate(id = "blank-title", title = " ", body = "Body", popupEnabled = true, sortOrder = 1)
    insertTemplate(id = "blank-body", title = "Blank Body", body = " ", popupEnabled = true, sortOrder = 2)

    val texts = launchPopupTexts()

    assertStorageUnavailableNoticeVisible(texts)
    assertBundledTemplateTitlesVisible(texts)
    assertEmptyTemplateStateHidden(texts)
  }

  @Test
  fun savedPopupRowsShowSavedTemplatesWithoutBundledFallbackRowsOrNotice() {
    val savedTemplateTitle = "Custom popup template"
    createPromptTemplatesTable()
    insertTemplate(
      id = "custom",
      title = savedTemplateTitle,
      body = "Custom {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )

    val texts = launchPopupTexts()

    assertTrue(texts.contains(savedTemplateTitle))
    assertBundledTemplateTitlesHidden(texts)
    assertStorageUnavailableNoticeHidden(texts)
    assertEmptyTemplateStateHidden(texts)
  }

  @Test
  fun availableEmptyStorageShowsEmptyTemplateStateWithoutBundledFallbackRows() {
    createPromptTemplatesTable()
    insertTemplate(id = "hidden", title = "Hidden", body = "Hidden {{selection}}", popupEnabled = false, sortOrder = 1)

    val texts = launchPopupTexts()

    assertTrue(texts.contains(string(R.string.process_text_template_empty_message)))
    assertTrue(texts.contains(string(R.string.process_text_manage_templates_action)))
    assertBundledTemplateTitlesHidden(texts)
    assertStorageUnavailableNoticeHidden(texts)
  }

  @Test
  fun generatedPromptStateShowsSaveActionAndSaveWritesHistoryOnce() {
    createPromptTemplatesTable()
    insertTemplate(
      id = "custom",
      title = "Custom popup template",
      body = "Custom {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )

    val activity = launchPopupActivity()
    activity.window.decorView.findClickableViewByText("Custom popup template").performClick()

    val saveButton = activity.window.decorView.findButtonByText(string(R.string.process_text_save_prompt_action))
    assertTrue(activity.window.decorView.visibleTextValues().contains(string(R.string.process_text_copy_prompt_action)))
    assertTrue(activity.window.decorView.visibleTextValues().contains(string(R.string.process_text_share_prompt_action)))
    saveButton.performClick()
    saveButton.performClick()

    assertEquals(string(R.string.process_text_saved_prompt_action), saveButton.text.toString())
    assertTrue(!saveButton.isEnabled)
    assertEquals(1, countHistoryRows())
  }

  private fun assertBundledTemplateTitlesVisible(texts: List<String>) {
    DefaultPopupTemplates.templates.forEach { template ->
      assertTrue(texts.contains(template.title))
    }
  }

  private fun assertStorageUnavailableNoticeVisible(texts: List<String>) {
    assertTrue(texts.contains(string(R.string.process_text_template_storage_unavailable_notice)))
  }

  private fun assertStorageUnavailableNoticeHidden(texts: List<String>) {
    assertFalse(texts.contains(string(R.string.process_text_template_storage_unavailable_notice)))
  }

  private fun assertEmptyTemplateStateHidden(texts: List<String>) {
    assertFalse(texts.contains(string(R.string.process_text_template_empty_message)))
  }

  private fun assertBundledTemplateTitlesHidden(texts: List<String>) {
    DefaultPopupTemplates.templates.forEach { template ->
      assertFalse(texts.contains(template.title))
    }
  }

  private fun string(resId: Int): String {
    return context.getString(resId)
  }

  private fun launchPopupTexts(): List<String> {
    return launchPopupActivity().window.decorView.visibleTextValues()
  }

  private fun launchPopupActivity(): ProcessTextPopupActivity {
    val intent = Intent(context, ProcessTextPopupActivity::class.java).apply {
      putExtra(Intent.EXTRA_PROCESS_TEXT, "Selected text")
    }

    return Robolectric.buildActivity(ProcessTextPopupActivity::class.java, intent)
      .setup()
      .get()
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

  private fun View.findButtonByText(expectedText: String): Button {
    if (this is Button && text.toString() == expectedText) {
      return this
    }

    if (this is ViewGroup) {
      for (index in 0 until childCount) {
        try {
          return getChildAt(index).findButtonByText(expectedText)
        } catch (_: NoSuchElementException) {
          // Continue searching siblings.
        }
      }
    }

    throw NoSuchElementException("No visible button found with text: $expectedText")
  }

  private fun View.findClickableViewByText(expectedText: String): View {
    if (this is TextView && text.toString() == expectedText) {
      return clickableAncestorOrSelf() ?: throw NoSuchElementException("No clickable view found with text: $expectedText")
    }

    if (this is ViewGroup) {
      for (index in 0 until childCount) {
        try {
          return getChildAt(index).findClickableViewByText(expectedText)
        } catch (_: NoSuchElementException) {
          // Continue searching siblings.
        }
      }
    }

    throw NoSuchElementException("No clickable view found with text: $expectedText")
  }

  private fun View.clickableAncestorOrSelf(): View? {
    if (isClickable) {
      return this
    }

    return (parent as? View)?.clickableAncestorOrSelf()
  }

  private fun countHistoryRows(): Int {
    SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { database ->
      database.rawQuery("SELECT COUNT(*) FROM ${NativePromptHistoryContract.tableName}", null).use { cursor ->
        cursor.moveToFirst()
        return cursor.getInt(0)
      }
    }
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

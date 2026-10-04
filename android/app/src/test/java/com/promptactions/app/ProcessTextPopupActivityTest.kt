package com.promptactions.app

import android.app.Application
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.ActivityInfo
import android.content.pm.ResolveInfo
import android.database.sqlite.SQLiteDatabase
import android.graphics.Typeface
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import android.widget.TextView
import androidx.test.core.app.ApplicationProvider
import java.io.File
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowToast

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
  fun oneScreenFlowShowsTemplateSelectedTextPreviewThenHandoffAndUpdatesPreview() {
    markPackageLaunchable(AiTargetPackages.CHATGPT)
    createPromptTemplatesTable()
    insertTemplate(
      id = "first",
      title = "First popup template",
      body = "First generated {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )
    insertTemplate(
      id = "second",
      title = "Second popup template",
      body = "Second generated {{selection}}",
      popupEnabled = true,
      sortOrder = 2
    )

    val activity = launchPopupActivity()
    val initialTexts = activity.window.decorView.visibleTextValues()

    assertTrue(initialTexts.contains("First popup template"))
    assertTrue(initialTexts.contains("Second popup template"))
    assertTrue(initialTexts.contains("Selected text"))
    assertTrue(initialTexts.contains("First generated Selected text"))
    assertAppearsBefore(initialTexts, string(R.string.process_text_template_heading), "Selected text")
    assertAppearsBefore(initialTexts, "Selected text", "First generated Selected text")
    assertAppearsBefore(initialTexts, "First generated Selected text", "Open ChatGPT")
    assertAppearsBefore(initialTexts, "First generated Selected text", string(R.string.process_text_copy_prompt_action))

    val firstTemplateRow = activity.window.decorView.findClickableViewByText("First popup template")
    val secondTemplateRow = activity.window.decorView.findClickableViewByText("Second popup template")
    assertTrue(firstTemplateRow.visibleTextValues().contains("✓"))
    assertTrue(secondTemplateRow.visibleTextValues().contains("›"))

    secondTemplateRow.performClick()

    val updatedTexts = activity.window.decorView.visibleTextValues()
    assertTrue(updatedTexts.contains("Second generated Selected text"))
    assertFalse(updatedTexts.contains("First generated Selected text"))
    assertTrue(firstTemplateRow.visibleTextValues().contains("›"))
    assertTrue(secondTemplateRow.visibleTextValues().contains("✓"))
  }

  @Test
  fun singletonTemplateAndSingletonAiTargetShowsCompactPreviewWithoutAutoOpening() {
    markPackageLaunchable(AiTargetPackages.GEMINI)
    createPromptTemplatesTable()
    insertTemplate(
      id = "custom",
      title = "Compact popup template",
      body = "Compact generated {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )

    val activity = launchPopupActivity()
    val texts = activity.window.decorView.visibleTextValues()

    assertTrue(texts.contains("Compact popup template"))
    assertTrue(texts.contains("Selected text"))
    assertTrue(texts.contains("Compact generated Selected text"))
    assertTrue(texts.contains("Open Gemini"))
    assertTrue(texts.contains(string(R.string.process_text_copy_prompt_action)))
    assertTrue(texts.contains(string(R.string.process_text_share_prompt_action)))
    assertFalse(texts.contains(string(R.string.process_text_template_heading)))
    assertFalse(texts.contains(string(R.string.process_text_handoff_heading)))
    assertFalse(texts.contains(string(R.string.process_text_handoff_gemini_action)))
    assertAppearsBefore(texts, "Selected text", "Compact generated Selected text")
    assertAppearsBefore(texts, "Compact generated Selected text", "Open Gemini")
    assertNull(shadowOf(activity).nextStartedActivity)

    activity.window.decorView.findClickableViewByText("Open Gemini").performClick()

    val startedIntent = shadowOf(activity).nextStartedActivity
    assertEquals(Intent.ACTION_SEND, startedIntent.action)
    assertEquals(AiTargetPackages.GEMINI, startedIntent.`package`)
    assertEquals(string(R.string.process_text_gemini_copied_direct_feedback), ShadowToast.getTextOfLatestToast())

    activity.window.decorView.findClickableViewByText(string(R.string.process_text_copy_prompt_action)).performClick()

    assertEquals(string(R.string.process_text_copy_prompt_success_feedback), ShadowToast.getTextOfLatestToast())
  }

  @Test
  fun nativePopupUsesReadableExplicitColorsAndExpectedTypefaceRoles() {
    markPackageLaunchable(AiTargetPackages.GEMINI)
    createPromptTemplatesTable()
    insertTemplate(
      id = "custom",
      title = "Readable popup template",
      body = "Readable generated {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )

    val visibleTextViews = launchPopupActivity().window.decorView.visibleTextViews()
    val promptActionsTitle = visibleTextViews.first { it.text.toString() == string(R.string.app_name) }
    val selectedTextPreview = visibleTextViews.first { it.text.toString() == "Selected text" }
    val generatedPromptPreview = visibleTextViews.first { it.text.toString() == "Readable generated Selected text" }
    val templateIdentity = visibleTextViews.first { it.text.toString() == "Readable popup template" }
    val openGeminiButton = visibleTextViews.first { it.text.toString() == "Open Gemini" }

    visibleTextViews.forEach { textView ->
      assertNotEquals("Expected explicit readable color for '${textView.text}'", 0, textView.currentTextColor)
    }
    assertEquals(NativePopupDesign.Colors.primaryText, promptActionsTitle.currentTextColor)
    assertEquals(NativePopupDesign.Colors.selectedTextCardText, selectedTextPreview.currentTextColor)
    assertEquals(NativePopupDesign.Colors.generatedPromptCardText, generatedPromptPreview.currentTextColor)
    assertEquals(Typeface.MONOSPACE, selectedTextPreview.typeface)
    assertEquals(Typeface.MONOSPACE, generatedPromptPreview.typeface)
    assertNotEquals(Typeface.MONOSPACE, templateIdentity.typeface)
    assertNotEquals(Typeface.MONOSPACE, openGeminiButton.typeface)
  }

  private fun shareIntentFor(packageName: String): Intent {
    return Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      setPackage(packageName)
    }
  }

  private fun launchIntentFor(packageName: String): Intent {
    return Intent(Intent.ACTION_MAIN).apply {
      addCategory(Intent.CATEGORY_LAUNCHER)
      setPackage(packageName)
    }
  }

  private fun assertAppearsBefore(texts: List<String>, earlierText: String, laterText: String) {
    val earlierIndex = texts.indexOf(earlierText)
    val laterIndex = texts.indexOf(laterText)

    assertTrue("Expected '$earlierText' to be visible", earlierIndex >= 0)
    assertTrue("Expected '$laterText' to be visible", laterIndex >= 0)
    assertTrue("Expected '$earlierText' to appear before '$laterText'", earlierIndex < laterIndex)
  }

  private fun assertBundledTemplateTitlesVisible(texts: List<String>) {
    DefaultPopupTemplates.templates.forEach { template ->
      assertTrue(texts.contains(template.title))
    }
  }

  private fun assertStorageUnavailableNoticeVisible(texts: List<String>) {
    assertTrue(texts.contains(string(R.string.process_text_template_storage_unavailable_notice)))
  }

  private fun string(resId: Int): String {
    return context.getString(resId)
  }

  private fun launchPopupTexts(): List<String> {
    return launchPopupActivity().window.decorView.visibleTextValues()
  }

  private fun launchPopupActivity(selectedText: String = "Selected text"): ProcessTextPopupActivity {
    val intent = Intent(context, ProcessTextPopupActivity::class.java).apply {
      putExtra(Intent.EXTRA_PROCESS_TEXT, selectedText)
    }

    return Robolectric.buildActivity(ProcessTextPopupActivity::class.java, intent)
      .setup()
      .get()
  }

  private fun View.visibleTextValues(): List<String> {
    return visibleTextViews().map { textView -> textView.text.toString() }
  }

  private fun View.visibleTextViews(): List<TextView> {
    if (visibility != View.VISIBLE) {
      return emptyList()
    }

    if (this is TextView) {
      return listOf(this)
    }

    if (this !is ViewGroup) {
      return emptyList()
    }

    return (0 until childCount).flatMap { index -> getChildAt(index).visibleTextViews() }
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

  private fun markPackageLaunchable(packageName: String) {
    val resolveInfo = ResolveInfo().apply {
      activityInfo = ActivityInfo().apply {
        this.packageName = packageName
        name = "$packageName.MainActivity"
      }
    }

    shadowOf(context.packageManager).addResolveInfoForIntent(launchIntentFor(packageName), resolveInfo)
    shadowOf(context.packageManager).addResolveInfoForIntent(shareIntentFor(packageName), resolveInfo)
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

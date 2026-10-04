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
  fun oneScreenFlowShowsCopyAndShareActionsWithoutSaveAction() {
    createPromptTemplatesTable()
    insertTemplate(
      id = "custom",
      title = "Custom popup template",
      body = "Custom {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )

    val generatedPromptTexts = launchPopupTexts()

    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_copy_prompt_action)))
    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_share_prompt_action)))
    assertFalse(generatedPromptTexts.contains("Save"))
    assertFalse(generatedPromptTexts.contains("Saved"))
  }

  @Test
  fun generatedPromptStateShowsOnlyInstalledFunctionalAiTargets() {
    markPackageLaunchable(AiTargetPackages.CHATGPT)
    markPackageLaunchable(AiTargetPackages.CLAUDE)
    markPackageLaunchable(AiTargetPackages.GEMINI)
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

    val generatedPromptTexts = activity.window.decorView.visibleTextValues()

    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_handoff_chatgpt_action)))
    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_handoff_claude_action)))
    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_handoff_gemini_action)))
    assertFalse(generatedPromptTexts.contains("Coming soon"))
    assertFalse(generatedPromptTexts.contains("Handoff support is not enabled yet"))
  }

  @Test
  fun generatedPromptStateShowsGeminiWithoutOtherAiTargetsWhenOnlyGeminiInstalled() {
    markPackageLaunchable(AiTargetPackages.GEMINI)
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

    val generatedPromptTexts = activity.window.decorView.visibleTextValues()

    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_copy_prompt_action)))
    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_share_prompt_action)))
    assertTrue(generatedPromptTexts.contains("Open Gemini"))
    assertFalse(generatedPromptTexts.contains(string(R.string.process_text_handoff_gemini_action)))
    assertFalse(generatedPromptTexts.contains(string(R.string.process_text_handoff_chatgpt_action)))
    assertFalse(generatedPromptTexts.contains(string(R.string.process_text_handoff_claude_action)))
    assertFalse(generatedPromptTexts.contains(string(R.string.process_text_no_ai_targets_detected_message)))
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
  }

  @Test
  fun oneTemplateOnlyCollapsesTemplateChooserWhileKeepingTargetChoices() {
    markPackageLaunchable(AiTargetPackages.CHATGPT)
    markPackageLaunchable(AiTargetPackages.CLAUDE)
    createPromptTemplatesTable()
    insertTemplate(
      id = "custom",
      title = "Only popup template",
      body = "Only generated {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )

    val texts = launchPopupTexts()

    assertTrue(texts.contains("Only popup template"))
    assertTrue(texts.contains("Only generated Selected text"))
    assertFalse(texts.contains(string(R.string.process_text_template_heading)))
    assertTrue(texts.contains(string(R.string.process_text_handoff_chatgpt_action)))
    assertTrue(texts.contains(string(R.string.process_text_handoff_claude_action)))
  }

  @Test
  fun oneAiTargetOnlyEmphasizesPrimaryOpenActionWithoutHandoffChooserRows() {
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

    val texts = launchPopupTexts()

    assertTrue(texts.contains(string(R.string.process_text_template_heading)))
    assertTrue(texts.contains("First popup template"))
    assertTrue(texts.contains("Second popup template"))
    assertTrue(texts.contains("Open ChatGPT"))
    assertFalse(texts.contains(string(R.string.process_text_handoff_heading)))
    assertFalse(texts.contains(string(R.string.process_text_handoff_chatgpt_action)))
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

  @Test
  fun generatedPromptStateHidesChatGptWhenNotInstalledAndKeepsUniversalActions() {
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

    val generatedPromptTexts = activity.window.decorView.visibleTextValues()

    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_copy_prompt_action)))
    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_share_prompt_action)))
    assertTrue(generatedPromptTexts.contains(string(R.string.process_text_no_ai_targets_detected_message)))
    assertFalse(generatedPromptTexts.contains(string(R.string.process_text_handoff_chatgpt_action)))
    assertFalse(generatedPromptTexts.contains(string(R.string.process_text_handoff_claude_action)))
    assertFalse(generatedPromptTexts.contains(string(R.string.process_text_handoff_gemini_action)))
  }

  @Test
  fun blankSelectedTextOffersNoHandoffActionSoEmptyPromptOutcomeIsUnreachableFromTheUi() {
    // The empty-prompt Toast in handOffToAiTarget guards a state the Activity never exposes today:
    // with blank selected text the template and handoff controls are not built at all.
    markPackageLaunchable(AiTargetPackages.GEMINI)
    createPromptTemplatesTable()
    insertTemplate(id = "bare", title = "Bare template", body = "{{selection}}", popupEnabled = true, sortOrder = 1)

    val activity = launchPopupActivity(selectedText = "   ")
    val texts = activity.window.decorView.visibleTextValues()

    assertTrue(texts.contains(string(R.string.process_text_empty_message)))
    assertFalse(texts.contains("Open Gemini"))
    assertFalse(texts.contains(string(R.string.process_text_copy_prompt_action)))
    assertFalse(texts.contains(string(R.string.process_text_share_prompt_action)))
    assertNull(shadowOf(activity).peekNextStartedActivity())
    assertNull(ShadowToast.getLatestToast())
    assertNull(clipboardText())
  }

  @Test
  fun handoffSharesDirectlyToTargetAndShowsDirectFeedback() {
    markPackageLaunchable(AiTargetPackages.GEMINI)
    insertSingleTemplate()

    val activity = launchPopupActivity()
    activity.window.decorView.findClickableViewByText("Open Gemini").performClick()

    val startedIntent = shadowOf(activity).nextStartedActivity
    assertEquals(Intent.ACTION_SEND, startedIntent.action)
    assertEquals(AiTargetPackages.GEMINI, startedIntent.`package`)
    assertEquals("text/plain", startedIntent.type)
    assertEquals("Custom Selected text", startedIntent.getStringExtra(Intent.EXTRA_TEXT))
    assertNull(shadowOf(activity).peekNextStartedActivity())
    assertEquals(string(R.string.process_text_gemini_copied_direct_feedback), ShadowToast.getTextOfLatestToast())
    assertEquals(Toast.LENGTH_LONG, ShadowToast.getLatestToast().duration)
  }

  @Test
  fun copyActionCopiesPromptWithoutStartingAnythingAndShowsCopiedFeedback() {
    insertSingleTemplate()

    val activity = launchPopupActivity()
    activity.window.decorView.findClickableViewByText(string(R.string.process_text_copy_prompt_action)).performClick()

    val clipboardManager = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    assertEquals("Custom Selected text", clipboardText())
    assertEquals(string(R.string.process_text_clipboard_label), clipboardManager.primaryClip?.description?.label)
    assertEquals(string(R.string.process_text_copy_prompt_success_feedback), ShadowToast.getTextOfLatestToast())
    assertNull(shadowOf(activity).peekNextStartedActivity())
  }

  @Test
  fun eachAiTargetHandsOffToItsOwnPackageWithItsOwnFeedback() {
    insertSingleTemplate()

    listOf(
      Triple(AiTargetPackages.CHATGPT, R.string.process_text_handoff_chatgpt_name, R.string.process_text_chatgpt_copied_direct_feedback),
      Triple(AiTargetPackages.CLAUDE, R.string.process_text_handoff_claude_name, R.string.process_text_claude_copied_direct_feedback),
      Triple(AiTargetPackages.GEMINI, R.string.process_text_handoff_gemini_name, R.string.process_text_gemini_copied_direct_feedback)
    ).forEach { (packageName, nameResId, directFeedbackResId) ->
      markPackageLaunchable(packageName)

      val activity = launchPopupActivity()
      val openAction = context.getString(R.string.process_text_open_ai_target_action, string(nameResId))
      activity.window.decorView.findClickableViewByText(openAction).performClick()

      assertEquals(packageName, shadowOf(activity).nextStartedActivity.`package`)
      assertEquals(string(directFeedbackResId), ShadowToast.getTextOfLatestToast())

      removeShareHandler(packageName)
      removeLaunchHandler(packageName)
    }
  }

  @Test
  fun handoffFallsBackToOpeningTargetWhenDirectShareIsNotResolvable() {
    markPackageLaunchable(AiTargetPackages.GEMINI)
    // Pin today's behaviour: the target is offered because it has a launcher, but with no
    // ACTION_SEND handler the handoff degrades to launching the app after copying.
    removeShareHandler(AiTargetPackages.GEMINI)
    insertSingleTemplate()

    val activity = launchPopupActivity()
    activity.window.decorView.findClickableViewByText("Open Gemini").performClick()

    val startedIntent = shadowOf(activity).nextStartedActivity
    assertEquals(Intent.ACTION_MAIN, startedIntent.action)
    assertTrue(startedIntent.categories.contains(Intent.CATEGORY_LAUNCHER))
    assertEquals(AiTargetPackages.GEMINI, startedIntent.`package`)
    assertNull(shadowOf(activity).peekNextStartedActivity())
    assertEquals(string(R.string.process_text_gemini_copied_opened_feedback), ShadowToast.getTextOfLatestToast())
    assertEquals("Custom Selected text", clipboardText())
  }

  @Test
  fun handoffReportsUnavailableAndStartsNothingWhenTargetCanNeitherShareNorLaunch() {
    markPackageLaunchable(AiTargetPackages.GEMINI)
    insertSingleTemplate()

    val activity = launchPopupActivity()
    val handoffButton = activity.window.decorView.findClickableViewByText("Open Gemini")
    removeShareHandler(AiTargetPackages.GEMINI)
    removeLaunchHandler(AiTargetPackages.GEMINI)
    handoffButton.performClick()

    assertNull(shadowOf(activity).peekNextStartedActivity())
    assertEquals(string(R.string.process_text_gemini_unavailable_feedback), ShadowToast.getTextOfLatestToast())
    assertEquals("Custom Selected text", clipboardText())
  }

  @Test
  fun handoffCopiesPromptToClipboardBeforeStartingTargetActivity() {
    markPackageLaunchable(AiTargetPackages.GEMINI)
    insertSingleTemplate()

    val activity = launchPopupActivity()
    val clipboardManager = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    var activityStartedWhenClipboardChanged: Intent? = null
    var clipboardChangeCount = 0
    clipboardManager.addPrimaryClipChangedListener {
      clipboardChangeCount++
      activityStartedWhenClipboardChanged = shadowOf(activity).peekNextStartedActivity()
    }

    activity.window.decorView.findClickableViewByText("Open Gemini").performClick()

    assertEquals(1, clipboardChangeCount)
    assertNull(activityStartedWhenClipboardChanged)
    assertEquals("Custom Selected text", clipboardText())
    assertEquals(string(R.string.process_text_clipboard_label), clipboardManager.primaryClip?.description?.label)
    assertNotNull(shadowOf(activity).peekNextStartedActivity())
  }

  private fun insertSingleTemplate() {
    createPromptTemplatesTable()
    insertTemplate(
      id = "custom",
      title = "Custom popup template",
      body = "Custom {{selection}}",
      popupEnabled = true,
      sortOrder = 1
    )
  }

  private fun clipboardText(): String? {
    val clipboardManager = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    return clipboardManager.primaryClip?.getItemAt(0)?.text?.toString()
  }

  private fun removeShareHandler(packageName: String) {
    shadowOf(context.packageManager).removeResolveInfosForIntent(shareIntentFor(packageName), packageName)
  }

  private fun removeLaunchHandler(packageName: String) {
    shadowOf(context.packageManager).removeResolveInfosForIntent(launchIntentFor(packageName), packageName)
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

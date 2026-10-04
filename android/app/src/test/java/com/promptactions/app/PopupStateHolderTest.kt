package com.promptactions.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class PopupStateHolderTest {
  private val summarize = PopupTemplate(id = "summarize", title = "Summarize", body = "Summarize: {{selection}}")
  private val translate = PopupTemplate(id = "translate", title = "Translate", body = "Translate: {{selection}}")

  private fun holder(
    selectedText: String? = "Selected text",
    templateLoadResult: PopupTemplateLoadResult = PopupTemplateLoadResult.Available(listOf(summarize, translate)),
    detectedTargetIds: Set<AiTargetId> = emptySet(),
    enabledTargetIds: Set<AiTargetId> = emptySet()
  ): PopupStateHolder {
    return PopupStateHolder(selectedText, templateLoadResult, detectedTargetIds, enabledTargetIds)
  }

  @Test
  fun savedTemplatesAreListedWithoutStorageNoticeOrEmptyState() {
    val state = holder().state

    assertEquals(listOf(summarize, translate), state.templates)
    assertFalse(state.showStorageNotice)
    assertFalse(state.showEmptyTemplateState)
    assertTrue(state.showTemplateHeading)
    assertTrue(state.showTemplateList)
  }

  @Test
  fun missingStorageListsBootstrapDefaultsWithoutStorageNotice() {
    val state = holder(templateLoadResult = PopupTemplateLoadResult.BootstrapFallback).state

    assertEquals(DefaultPopupTemplates.templates, state.templates)
    assertFalse(state.showStorageNotice)
    assertFalse(state.showEmptyTemplateState)
  }

  @Test
  fun unreadableStorageListsBootstrapDefaultsWithStorageNotice() {
    val state = holder(
      templateLoadResult = PopupTemplateLoadResult.Unavailable(UnavailableReason.QueryFailed)
    ).state

    assertEquals(DefaultPopupTemplates.templates, state.templates)
    assertTrue(state.showStorageNotice)
    assertFalse(state.showEmptyTemplateState)
  }

  @Test
  fun savedStorageWithNoPopupTemplatesShowsEmptyStateInsteadOfBootstrapDefaults() {
    val state = holder(templateLoadResult = PopupTemplateLoadResult.Available(emptyList())).state

    assertEquals(emptyList<PopupTemplate>(), state.templates)
    assertTrue(state.showEmptyTemplateState)
    assertFalse(state.showStorageNotice)
    assertTrue(state.showTemplateHeading)
    assertFalse(state.showTemplateList)
  }

  @Test
  fun singleTemplateCollapsesTheTemplateChooser() {
    val state = holder(templateLoadResult = PopupTemplateLoadResult.Available(listOf(summarize))).state

    assertEquals(listOf(summarize), state.templates)
    assertFalse(state.showTemplateHeading)
    assertFalse(state.showTemplateList)
    assertFalse(state.showEmptyTemplateState)
  }

  @Test
  fun onlyTargetsThatAreBothInstalledAndEnabledAreVisible() {
    val state = holder(
      detectedTargetIds = setOf(AiTargetId.CHATGPT, AiTargetId.CLAUDE),
      enabledTargetIds = setOf(AiTargetId.CLAUDE, AiTargetId.GEMINI)
    ).state

    assertEquals(setOf(AiTargetId.CLAUDE), state.visibleTargetIds)
  }

  @Test
  fun severalVisibleTargetsAreOfferedAsAChooserWithNoSingletonTarget() {
    val targets = setOf(AiTargetId.CHATGPT, AiTargetId.GEMINI)
    val state = holder(detectedTargetIds = targets, enabledTargetIds = targets).state

    assertNull(state.singletonTargetId)
    assertEquals(targets, state.targetChoiceIds)
    assertTrue(state.showHandoffHeading)
    assertFalse(state.showNoTargetsMessage)
  }

  @Test
  fun aLoneVisibleTargetBecomesTheSingletonTargetInsteadOfAChooser() {
    val state = holder(
      detectedTargetIds = setOf(AiTargetId.GEMINI),
      enabledTargetIds = setOf(AiTargetId.CHATGPT, AiTargetId.GEMINI)
    ).state

    assertEquals(AiTargetId.GEMINI, state.singletonTargetId)
    assertEquals(emptySet<AiTargetId>(), state.targetChoiceIds)
    assertFalse(state.showHandoffHeading)
    assertFalse(state.showNoTargetsMessage)
  }

  @Test
  fun noVisibleTargetsShowsTheNoTargetsMessageUnderTheHandoffHeading() {
    val state = holder(
      detectedTargetIds = setOf(AiTargetId.CHATGPT),
      enabledTargetIds = emptySet()
    ).state

    assertNull(state.singletonTargetId)
    assertEquals(emptySet<AiTargetId>(), state.targetChoiceIds)
    assertTrue(state.showHandoffHeading)
    assertTrue(state.showNoTargetsMessage)
  }

  @Test
  fun firstTemplateIsSelectedInitiallyWithItsGeneratedPrompt() {
    val state = holder().state

    assertTrue(state.hasSelectedText)
    assertEquals("Selected text", state.selectedText)
    assertEquals(summarize, state.selectedTemplate)
    assertEquals("Summarize: Selected text", state.generatedPrompt)
    assertFalse(state.isDismissed)
  }

  @Test
  fun selectingAnotherTemplateRegeneratesThePromptFromIt() {
    val holder = holder()

    holder.select("translate")

    assertEquals(translate, holder.state.selectedTemplate)
    assertEquals("Translate: Selected text", holder.state.generatedPrompt)
  }

  @Test
  fun selectingAnUnknownTemplateKeepsTheCurrentSelection() {
    val holder = holder()
    val before = holder.state

    holder.select("missing")

    assertEquals(before, holder.state)
  }

  @Test
  fun emptyTemplateStateHasNoGeneratedPromptAndOffersNoHandoff() {
    val state = holder(
      templateLoadResult = PopupTemplateLoadResult.Available(emptyList()),
      detectedTargetIds = setOf(AiTargetId.CHATGPT, AiTargetId.CLAUDE),
      enabledTargetIds = setOf(AiTargetId.CHATGPT, AiTargetId.CLAUDE)
    ).state

    assertNull(state.selectedTemplate)
    assertNull(state.generatedPrompt)
    assertEquals(emptySet<AiTargetId>(), state.targetChoiceIds)
    assertFalse(state.showHandoffHeading)
    assertFalse(state.showNoTargetsMessage)
  }

  @Test
  fun blankSelectedTextGeneratesNoPromptEvenWhenATemplateIsSelected() {
    listOf(null, "", "   ").forEach { selectedText ->
      val holder = holder(selectedText = selectedText)

      holder.select("translate")

      assertFalse(holder.state.hasSelectedText)
      assertNull(holder.state.selectedTemplate)
      assertNull(holder.state.generatedPrompt)
    }
  }

  @Test
  fun backDismissesThePopupAndKeepsTheRestOfTheState() {
    val holder = holder()
    val before = holder.state

    holder.back()

    assertTrue(holder.state.isDismissed)
    assertEquals(before.copy(isDismissed = true), holder.state)
  }
}

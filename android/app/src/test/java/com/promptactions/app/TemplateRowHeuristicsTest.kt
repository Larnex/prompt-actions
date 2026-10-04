package com.promptactions.app

import org.junit.Assert.assertEquals
import org.junit.Test

class TemplateRowHeuristicsTest {
  private fun icon(id: String, title: String = "Untitled") =
    PopupTemplate(id = id, title = title, body = "Body").rowIconText()

  private fun description(body: String, title: String = "Title") =
    PopupTemplate(id = "custom", title = title, body = body).rowDescription()

  @Test
  fun eachKeywordGroupMapsToItsGlyphForDefaultTemplates() {
    val glyphByTitle = listOf(
      "Summarize" to "Σ",
      "Quick summary" to "Σ",
      "Coding help" to "</>",
      "Review code" to "</>",
      "Study guide" to "N",
      "Meeting notes" to "N",
      "Simple words" to "?",
      "Explain this" to "?",
      "In plain terms" to "?",
      "Critique" to "!",
      "Weak argument" to "!",
      "Analyze" to "!",
      "Analysis" to "!",
      "Translate" to "⇄",
      "Translation" to "⇄",
      "Rewrite" to "✎",
      "Better writing" to "✎",
      "Reply" to "↩",
      "Response" to "↩",
      "History" to "⌛",
      "Historical context" to "⌛"
    )

    glyphByTitle.forEach { (title, glyph) ->
      assertEquals(title, glyph, icon("default-a", title))
    }
  }

  @Test
  fun keywordsMatchOnTheIdAsWellAsTheTitle() {
    assertEquals("Σ", icon("default-summarize", "Untitled"))
  }

  @Test
  fun matchingIgnoresCase() {
    assertEquals("⇄", icon("DEFAULT-X", "TRANSLATE"))
  }

  @Test
  fun earlierKeywordGroupsWinWhenSeveralMatch() {
    assertEquals("Σ", icon("default-a", "Summarize and translate"))
  }

  @Test
  fun legacyDefaultIdsAreTreatedAsDefaults() {
    assertEquals("Σ", icon("summarize"))
    assertEquals("?", icon("simple_terms"))
    assertEquals("⇄", icon("translate"))
  }

  @Test
  fun defaultTemplateWithNoKeywordFallsBackToTheGenericGlyph() {
    assertEquals("◇", icon("default-a", "Something else"))
  }

  @Test
  fun userTemplatesAlwaysGetTheGenericGlyphEvenWhenTheTitleMatchesAKeyword() {
    assertEquals("◇", icon("custom-1", "Summarize"))
  }

  @Test
  fun descriptionIsTheFirstBodyLineWithTheSelectionPlaceholderRemoved() {
    assertEquals("Summarize this", description("Summarize this {{selection}}\nMore"))
  }

  @Test
  fun descriptionSkipsBlankLinesAndTheSelectedTextLabel() {
    assertEquals(
      "Be concise.",
      description("\n  \nSelected text:\n{{selection}}\nBe concise.")
    )
    assertEquals("Be concise.", description("SELECTED TEXT:\nBe concise."))
  }

  @Test
  fun descriptionFallsBackToTheTitleWhenNoLineIsMeaningful() {
    assertEquals("Title", description("{{selection}}"))
    assertEquals("Title", description(""))
  }
}

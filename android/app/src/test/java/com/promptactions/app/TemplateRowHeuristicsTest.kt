package com.promptactions.app

import org.junit.Assert.assertEquals
import org.junit.Test

class TemplateRowHeuristicsTest {
  private fun icon(id: String, title: String = "Untitled") = templateRowIconText(id, title)

  @Test
  fun eachKeywordGroupMapsToItsGlyphForDefaultTemplates() {
    val expected = listOf(
      "default-a" to "Summarize" to "Σ",
      "default-a" to "Quick summary" to "Σ",
      "default-a" to "Coding help" to "</>",
      "default-a" to "Review code" to "</>",
      "default-a" to "Study guide" to "N",
      "default-a" to "Meeting notes" to "N",
      "default-a" to "Simple words" to "?",
      "default-a" to "Explain this" to "?",
      "default-a" to "In plain terms" to "?",
      "default-a" to "Critique" to "!",
      "default-a" to "Weak argument" to "!",
      "default-a" to "Analyze" to "!",
      "default-a" to "Analysis" to "!",
      "default-a" to "Translate" to "⇄",
      "default-a" to "Translation" to "⇄",
      "default-a" to "Rewrite" to "✎",
      "default-a" to "Better writing" to "✎",
      "default-a" to "Reply" to "↩",
      "default-a" to "Response" to "↩",
      "default-a" to "History" to "⌛",
      "default-a" to "Historical context" to "⌛"
    )

    expected.forEach { (idAndTitle, glyph) ->
      assertEquals(idAndTitle.second, glyph, icon(idAndTitle.first, idAndTitle.second))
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
    assertEquals("Summarize this", templateRowDescription("Summarize this {{selection}}\nMore", "Title"))
  }

  @Test
  fun descriptionSkipsBlankLinesAndTheSelectedTextLabel() {
    assertEquals(
      "Be concise.",
      templateRowDescription("\n  \nSelected text:\n{{selection}}\nBe concise.", "Title")
    )
    assertEquals("Be concise.", templateRowDescription("SELECTED TEXT:\nBe concise.", "Title"))
  }

  @Test
  fun descriptionFallsBackToTheTitleWhenNoLineIsMeaningful() {
    assertEquals("Title", templateRowDescription("{{selection}}", "Title"))
    assertEquals("Title", templateRowDescription("", "Title"))
  }
}

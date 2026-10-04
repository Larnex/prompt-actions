package com.promptactions.app

private const val FALLBACK_ICON = "◇"

// First meaningful body line, so the row hints at what the template does rather than echoing its title.
internal fun PopupTemplate.rowDescription(): String {
  return body.lineSequence()
    .map { line -> line.replace("{{selection}}", "").trim() }
    .firstOrNull { line ->
      line.isNotBlank() && !line.equals("selected text:", ignoreCase = true)
    }
    ?: title
}

// Only bundled defaults get a keyword-matched glyph; user-created templates always get the generic one.
internal fun PopupTemplate.rowIconText(): String {
  val normalizedId = id.lowercase()
  val normalizedIdentity = "$normalizedId ${title.lowercase()}"
  // The three bare ids are legacy defaults that predate the "default-" prefix.
  val isKnownDefaultTemplate = normalizedId.startsWith("default-") ||
    normalizedId in setOf("summarize", "simple_terms", "translate")

  if (!isKnownDefaultTemplate) {
    return FALLBACK_ICON
  }

  return when {
    normalizedIdentity.hasAnyKeyword("summarize", "summary") -> "Σ"
    normalizedIdentity.hasAnyKeyword("coding", "code") -> "</>"
    normalizedIdentity.hasAnyKeyword("study", "notes") -> "N"
    normalizedIdentity.hasAnyKeyword("simple", "explain", "terms") -> "?"
    normalizedIdentity.hasAnyKeyword("critique", "argument", "analyze", "analysis") -> "!"
    normalizedIdentity.hasAnyKeyword("translate", "translation") -> "⇄"
    normalizedIdentity.hasAnyKeyword("rewrite", "writing") -> "✎"
    normalizedIdentity.hasAnyKeyword("reply", "response") -> "↩"
    normalizedIdentity.hasAnyKeyword("history", "historical") -> "⌛"
    else -> FALLBACK_ICON
  }
}

private fun String.hasAnyKeyword(vararg keywords: String): Boolean {
  return keywords.any { keyword -> contains(keyword) }
}

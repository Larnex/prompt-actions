package com.promptactions.app

internal object PromptTemplateRenderer {
  fun render(body: String, selectedText: String): String {
    return body.replace(SELECTION_PLACEHOLDER, selectedText)
  }

  private const val SELECTION_PLACEHOLDER = "{{selection}}"
}

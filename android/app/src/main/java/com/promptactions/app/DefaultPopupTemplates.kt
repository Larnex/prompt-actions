package com.promptactions.app

internal object DefaultPopupTemplates {
  val templates = listOf(
    PopupTemplate(
      id = "summarize",
      title = "Summarize",
      body = "Summarize the selected text in 3 concise bullet points.\n\nSelected text:\n{{selection}}"
    ),
    PopupTemplate(
      id = "simple_terms",
      title = "Explain in simple terms",
      body = "Explain the selected text in simple terms. Use short sentences and include one example.\n\nSelected text:\n{{selection}}"
    ),
    PopupTemplate(
      id = "translate",
      title = "Translate",
      body = "Translate the selected text. Preserve the original meaning and note any important nuance.\n\nSelected text:\n{{selection}}"
    )
  )
}

package com.promptactions.app

// Bootstrap defaults. Must equal the default prompt templates in contracts/native-shared.json
// (verified by NativeSharedContractTest).
internal object DefaultPopupTemplates {
  val templates = listOf(
    PopupTemplate(
      id = "default-reading-summarize",
      title = "Summarize",
      body = "Summarize the selected text clearly. Include the main idea, key supporting points, and any useful caveats.\n\nSelected text:\n{{selection}}"
    ),
    PopupTemplate(
      id = "default-study-notes",
      title = "Turn into study notes",
      body = "Turn the selected text into concise study notes. Use headings, bullets, and define important terms.\n\nSelected text:\n{{selection}}"
    ),
    PopupTemplate(
      id = "default-writing-rewrite-clearly",
      title = "Rewrite clearly",
      body = "Rewrite the selected text so it is clearer and easier to read. Preserve the original meaning and avoid adding unsupported details.\n\nSelected text:\n{{selection}}"
    ),
    PopupTemplate(
      id = "default-thinking-critique-arguments",
      title = "Critique arguments",
      body = "Critique the selected text. Identify its main claims, assumptions, weak points, and possible counterarguments.\n\nSelected text:\n{{selection}}"
    ),
    PopupTemplate(
      id = "default-coding-explain-code",
      title = "Explain code",
      body = "Explain the selected code or technical text. Describe what it does, important details, and any potential issues.\n\nSelected text:\n{{selection}}"
    ),
    PopupTemplate(
      id = "default-translation-translate",
      title = "Translate",
      body = "Translate the selected text into natural English. If it is already English, explain the meaning in simpler wording.\n\nSelected text:\n{{selection}}"
    )
  )
}

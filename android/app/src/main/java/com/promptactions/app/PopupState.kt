package com.promptactions.app

internal data class PopupState(
  val selectedText: String?,
  val templates: List<PopupTemplate>,
  val showStorageNotice: Boolean,
  val showEmptyTemplateState: Boolean,
  val selectedTemplate: PopupTemplate?,
  val visibleTargetIds: Set<AiTargetId>,
  val isDismissed: Boolean = false
) {
  val hasSelectedText: Boolean get() = !selectedText.isNullOrBlank()

  val generatedPrompt: String? = if (selectedTemplate != null && !selectedText.isNullOrBlank()) {
    PromptTemplateRenderer.render(selectedTemplate.body, selectedText)
  } else {
    null
  }

  // Singleton-template rule: a lone template needs no chooser.
  val showTemplateHeading: Boolean get() = templates.size != 1
  val showTemplateList: Boolean get() = templates.size > 1

  // Singleton-target rule: a lone visible target is offered as the primary action, not as a chooser.
  // Handoff is only offered once there is a generated prompt to hand off.
  val singletonTargetId: AiTargetId? get() = visibleTargetIds.singleOrNull()
  val targetChoiceIds: Set<AiTargetId>
    get() = if (generatedPrompt != null && singletonTargetId == null) visibleTargetIds else emptySet()
  val showHandoffHeading: Boolean get() = generatedPrompt != null && singletonTargetId == null
  val showNoTargetsMessage: Boolean get() = generatedPrompt != null && visibleTargetIds.isEmpty()
}

// A plain state holder, not a ViewModel: the popup is short-lived and rebuilt from its Intent.
internal class PopupStateHolder(
  selectedText: String?,
  templateLoadResult: PopupTemplateLoadResult,
  detectedTargetIds: Set<AiTargetId>,
  enabledTargetIds: Set<AiTargetId>
) {
  var state: PopupState = run {
    val templates = when (templateLoadResult) {
      is PopupTemplateLoadResult.Available -> templateLoadResult.templates
      PopupTemplateLoadResult.BootstrapFallback,
      is PopupTemplateLoadResult.Unavailable -> DefaultPopupTemplates.templates
    }

    PopupState(
      selectedText = selectedText,
      templates = templates,
      showStorageNotice = templateLoadResult is PopupTemplateLoadResult.Unavailable,
      showEmptyTemplateState = templates.isEmpty(),
      selectedTemplate = templates.firstOrNull().takeUnless { selectedText.isNullOrBlank() },
      visibleTargetIds = detectedTargetIds.intersect(enabledTargetIds)
    )
  }
    private set

  fun select(templateId: String) {
    if (!state.hasSelectedText) {
      return
    }

    val template = state.templates.firstOrNull { template -> template.id == templateId } ?: return
    state = state.copy(selectedTemplate = template)
  }

  // The popup is a one-screen flow, so going back leaves it.
  fun back() {
    state = state.copy(isDismissed = true)
  }
}

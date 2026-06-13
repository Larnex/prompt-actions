package com.promptactions.app

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.text.TextUtils
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast

class ProcessTextPopupActivity : Activity() {
  private data class PopupTemplatePickerContent(
    val templates: List<PopupTemplate>,
    val shouldShowStorageNotice: Boolean,
    val shouldShowEmptyTemplateState: Boolean
  )

  private var isGeneratedPromptState = false
  private var navigateBackFromGeneratedPrompt: (() -> Unit)? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setFinishOnTouchOutside(true)

    val processTextState = intent.getProcessTextState()
    val selectedText = processTextState.selectedText
    val hasSelectedText = !selectedText.isNullOrBlank()

    val density = resources.displayMetrics.density
    val horizontalPadding = NativePopupDesign.dp(NativePopupDesign.Spacing.containerHorizontalPaddingDp, density)
    val verticalPadding = NativePopupDesign.dp(NativePopupDesign.Spacing.containerVerticalPaddingDp, density)

    val containerBackground = GradientDrawable().apply {
      shape = GradientDrawable.RECTANGLE
      setColor(NativePopupDesign.Colors.containerBackground)
      cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.containerCornerRadiusDp, density)
    }

    val container = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL
      setPadding(horizontalPadding, verticalPadding, horizontalPadding, verticalPadding)
      background = containerBackground
      elevation = NativePopupDesign.dpFloat(NativePopupDesign.Shape.containerElevationDp, density)
      layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
      )
    }

    val iconTile = TextView(this).apply {
      text = "✦"
      textSize = NativePopupDesign.Typography.iconTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      setTextColor(NativePopupDesign.Colors.iconTileText)
      setPadding(
        NativePopupDesign.dp(NativePopupDesign.Spacing.iconTileInnerPaddingDp, density),
        NativePopupDesign.dp(NativePopupDesign.Spacing.iconTileInnerPaddingDp, density),
        NativePopupDesign.dp(NativePopupDesign.Spacing.iconTileInnerPaddingDp, density),
        NativePopupDesign.dp(NativePopupDesign.Spacing.iconTileInnerPaddingDp, density)
      )
      background = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        setColor(NativePopupDesign.Colors.iconTileBackground)
        cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.iconTileCornerRadiusDp, density)
      }
    }

    val title = TextView(this).apply {
      text = getString(R.string.app_name)
      textSize = NativePopupDesign.Typography.titleTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.START
    }

    val subtitle = TextView(this).apply {
      text = if (hasSelectedText) {
        getString(R.string.process_text_header_subtitle)
      } else {
        getString(R.string.process_text_empty_message)
      }
      textSize = NativePopupDesign.Typography.subtitleTextSizeSp
      setTextColor(NativePopupDesign.Colors.subtitleText)
      gravity = Gravity.START
    }

    val headerTextColumn = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_VERTICAL
      addView(
        title,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        )
      )
      addView(
        subtitle,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        )
      )
    }

    val header = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
      addView(
        iconTile,
        LinearLayout.LayoutParams(
          NativePopupDesign.dp(NativePopupDesign.Spacing.iconTileSizeDp, density),
          NativePopupDesign.dp(NativePopupDesign.Spacing.iconTileSizeDp, density)
        )
      )
      addView(
        headerTextColumn,
        LinearLayout.LayoutParams(
          0,
          ViewGroup.LayoutParams.WRAP_CONTENT,
          1f
        ).apply {
          leftMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.headerGapDp, density)
        }
      )
    }

    container.addView(
      header,
      LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
      )
    )

    val manageTemplatesButton = Button(this).apply {
      text = getString(R.string.process_text_manage_templates_action)
      textSize = NativePopupDesign.Typography.actionTextSizeSp
      isAllCaps = false
      setTextColor(NativePopupDesign.Colors.manageTemplatesButtonText)
      background = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        setColor(NativePopupDesign.Colors.manageTemplatesButtonBackground)
        setStroke(
          NativePopupDesign.dp(NativePopupDesign.Shape.manageTemplatesButtonStrokeWidthDp, density),
          NativePopupDesign.Colors.manageTemplatesButtonStroke
        )
        cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.manageTemplatesButtonCornerRadiusDp, density)
      }
      setOnClickListener {
        openTemplateManagement()
      }
    }

    if (hasSelectedText) {
      val preview = TextView(this).apply {
        text = selectedText
        textSize = NativePopupDesign.Typography.previewTextSizeSp
        typeface = Typeface.MONOSPACE
        gravity = Gravity.START
      }

      val previewMaxHeight = minOf(
        (resources.displayMetrics.heightPixels * NativePopupDesign.Preview.selectedTextMaxScreenFraction).toInt(),
        NativePopupDesign.dp(NativePopupDesign.Preview.selectedTextMaxHeightDp, density)
      )

      val previewScrollContainer = BoundedHeightScrollView(this, previewMaxHeight).apply {
        val previewPadding = NativePopupDesign.dp(NativePopupDesign.Spacing.previewInnerPaddingDp, density)
        setPadding(previewPadding, previewPadding, previewPadding, previewPadding)
        isFillViewport = false
        isNestedScrollingEnabled = true
        keepParentFromInterceptingScrollableTouches()
        background = GradientDrawable().apply {
          shape = GradientDrawable.RECTANGLE
          setColor(NativePopupDesign.Colors.selectedTextCardBackground)
          setStroke(
            NativePopupDesign.dp(NativePopupDesign.Shape.selectedTextCardStrokeWidthDp, density),
            NativePopupDesign.Colors.selectedTextCardStroke
          )
          cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.previewCornerRadiusDp, density)
        }
        addView(
          preview,
          ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          )
        )
      }

      container.addView(
        previewScrollContainer,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.selectedTextPreviewTopMarginDp, density)
        }
      )

      val templateHeading = TextView(this).apply {
        text = getString(R.string.process_text_template_heading)
        textSize = NativePopupDesign.Typography.bodyTextSizeSp
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.START
      }

      container.addView(
        templateHeading,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.templateHeadingTopMarginDp, density)
        }
      )

      val generatedPromptBackButton = TextView(this).apply {
        text = getString(R.string.process_text_back_to_templates_action)
        contentDescription = getString(R.string.process_text_back_to_templates_action)
        textSize = NativePopupDesign.Typography.actionTextSizeSp
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.START
        setTextColor(NativePopupDesign.Colors.manageTemplatesButtonText)
        isClickable = true
        isFocusable = true
        visibility = View.GONE
      }

      val generatedPromptHeading = TextView(this).apply {
        text = getString(R.string.process_text_generated_prompt_heading)
        textSize = NativePopupDesign.Typography.titleTextSizeSp
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.START
        visibility = View.GONE
      }

      val generatedPromptSubheading = TextView(this).apply {
        text = getString(R.string.process_text_handoff_heading)
        textSize = NativePopupDesign.Typography.subtitleTextSizeSp
        setTextColor(NativePopupDesign.Colors.subtitleText)
        gravity = Gravity.START
        visibility = View.GONE
      }

      val generatedPromptPreview = TextView(this).apply {
        textSize = NativePopupDesign.Typography.previewTextSizeSp
        typeface = Typeface.MONOSPACE
        gravity = Gravity.START
        setTextColor(NativePopupDesign.Colors.generatedPromptCardText)
      }

      val generatedPromptMaxHeight = minOf(
        (resources.displayMetrics.heightPixels * NativePopupDesign.Preview.generatedPromptMaxScreenFraction).toInt(),
        NativePopupDesign.dp(NativePopupDesign.Preview.generatedPromptMaxHeightDp, density)
      )

      val generatedPromptPreviewScrollContainer = BoundedHeightScrollView(this, generatedPromptMaxHeight).apply {
        val previewPadding = NativePopupDesign.dp(NativePopupDesign.Spacing.previewInnerPaddingDp, density)
        setPadding(previewPadding, previewPadding, previewPadding, previewPadding)
        isFillViewport = false
        isNestedScrollingEnabled = true
        keepParentFromInterceptingScrollableTouches()
        visibility = View.GONE
        background = GradientDrawable().apply {
          shape = GradientDrawable.RECTANGLE
          setColor(NativePopupDesign.Colors.generatedPromptCardBackground)
          setStroke(
            NativePopupDesign.dp(NativePopupDesign.Shape.generatedPromptCardStrokeWidthDp, density),
            NativePopupDesign.Colors.generatedPromptCardStroke
          )
          cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.previewCornerRadiusDp, density)
        }
        addView(
          generatedPromptPreview,
          ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          )
        )
      }

      var currentGeneratedPrompt: String? = null
      var currentGeneratedTemplate: PopupTemplate? = null
      var isCurrentGeneratedPromptSaved = false

      val handoffHeading = TextView(this).apply {
        text = getString(R.string.process_text_handoff_heading)
        textSize = NativePopupDesign.Typography.bodyTextSizeSp
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.START
        visibility = View.GONE
      }

      val enabledAiTargetSettings = SharedAiTargetSettingsStorage(this).getEnabledAiTargetsOrNull()
      val unfilteredDetectedAiTargets = AiTargetDetector(packageManager).detectAvailableAiTargets()
      val detectedAiTargets = AiTargetDetector(packageManager).detectAvailableAiTargets(enabledAiTargetSettings)
      val areDetectedAiTargetsHiddenBySettings = enabledAiTargetSettings != null &&
        unfilteredDetectedAiTargets.isNotEmpty() &&
        detectedAiTargets.isEmpty()

      val noAiTargetsMessage = TextView(this).apply {
        text = if (areDetectedAiTargetsHiddenBySettings) {
          getString(R.string.process_text_ai_targets_disabled_message)
        } else {
          getString(R.string.process_text_no_ai_targets_detected_message)
        }
        textSize = NativePopupDesign.Typography.actionTextSizeSp
        gravity = Gravity.START
        visibility = View.GONE
      }

      val chatGptRow = createAiTargetRow(
        label = getString(R.string.process_text_handoff_chatgpt_action),
        description = getString(R.string.process_text_handoff_chatgpt_description),
        iconText = "C",
        density = density
      ) {
        handOffToChatGpt(currentGeneratedPrompt)
      }.apply {
        visibility = View.GONE
      }

      val claudeRow = createAiTargetRow(
        label = getString(R.string.process_text_handoff_claude_action),
        description = getString(R.string.process_text_handoff_placeholder_description),
        iconText = "C",
        density = density
      ) {
        showAiTargetPlaceholder(currentGeneratedPrompt)
      }.apply {
        visibility = View.GONE
      }

      val geminiRow = createAiTargetRow(
        label = getString(R.string.process_text_handoff_gemini_action),
        description = getString(R.string.process_text_handoff_placeholder_description),
        iconText = "G",
        density = density
      ) {
        showAiTargetPlaceholder(currentGeneratedPrompt)
      }.apply {
        visibility = View.GONE
      }

      val copyPromptButton = createBottomActionButton(
        label = getString(R.string.process_text_copy_prompt_action),
        density = density,
        isPrimary = true
      ) {
        copyGeneratedPrompt(currentGeneratedPrompt)
      }

      val sharePromptButton = createBottomActionButton(
        label = getString(R.string.process_text_share_prompt_action),
        density = density,
        isPrimary = false
      ) {
        shareGeneratedPrompt(currentGeneratedPrompt)
      }

      fun markCurrentPromptUnsaved(savePromptButton: Button) {
        isCurrentGeneratedPromptSaved = false
        savePromptButton.isEnabled = true
        savePromptButton.text = getString(R.string.process_text_save_prompt_action)
      }

      fun markCurrentPromptSaved(savePromptButton: Button) {
        isCurrentGeneratedPromptSaved = true
        savePromptButton.isEnabled = false
        savePromptButton.text = getString(R.string.process_text_saved_prompt_action)
      }

      lateinit var savePromptButton: Button
      savePromptButton = createBottomActionButton(
        label = getString(R.string.process_text_save_prompt_action),
        density = density,
        isPrimary = false
      ) {
        val template = currentGeneratedTemplate
        val prompt = currentGeneratedPrompt

        if (isCurrentGeneratedPromptSaved) {
          Toast.makeText(this, R.string.process_text_save_prompt_duplicate_feedback, Toast.LENGTH_SHORT).show()
          return@createBottomActionButton
        }

        val result = saveGeneratedPromptToHistory(template, selectedText, prompt)
        when (result) {
          is PromptHistorySaveResult.Saved -> {
            markCurrentPromptSaved(savePromptButton)
            Toast.makeText(this, R.string.process_text_save_prompt_success_feedback, Toast.LENGTH_SHORT).show()
          }
          PromptHistorySaveResult.InvalidPrompt -> {
            Toast.makeText(this, R.string.process_text_save_prompt_empty_feedback, Toast.LENGTH_SHORT).show()
          }
          PromptHistorySaveResult.Unavailable -> {
            Toast.makeText(this, R.string.process_text_save_prompt_error_feedback, Toast.LENGTH_SHORT).show()
          }
        }
      }

      val bottomActionBar = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER
        visibility = View.GONE
        addView(
          copyPromptButton,
          LinearLayout.LayoutParams(
            0,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            1f
          )
        )
        addView(
          sharePromptButton,
          LinearLayout.LayoutParams(
            0,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            1f
          ).apply {
            leftMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.bottomActionGapDp, density)
          }
        )
        addView(
          savePromptButton,
          LinearLayout.LayoutParams(
            0,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            1f
          ).apply {
            leftMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.bottomActionGapDp, density)
          }
        )
      }

      val popupTemplatePickerContent = resolvePopupTemplatePickerContent(
        SharedTemplateStorage(this).loadPopupEnabledTemplates()
      )
      val popupTemplates = popupTemplatePickerContent.templates
      val shouldShowTemplateStorageNotice = popupTemplatePickerContent.shouldShowStorageNotice
      val shouldShowEmptyTemplateState = popupTemplatePickerContent.shouldShowEmptyTemplateState
      val templateStorageNotice = createTemplateStatusMessage(
        R.string.process_text_template_storage_unavailable_notice,
        shouldShowTemplateStorageNotice
      )
      val emptyTemplateStateMessage = createTemplateStatusMessage(
        R.string.process_text_template_empty_message,
        shouldShowEmptyTemplateState
      )

      if (shouldShowTemplateStorageNotice) {
        container.addView(
          templateStorageNotice,
          LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          ).apply {
            topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.handoffMessageTopMarginDp, density)
          }
        )
      }

      if (shouldShowEmptyTemplateState) {
        container.addView(
          emptyTemplateStateMessage,
          LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          ).apply {
            topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.handoffMessageTopMarginDp, density)
          }
        )
      }

      val templateListContent = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
      }

      val templateListMaxHeight = minOf(
        (resources.displayMetrics.heightPixels * NativePopupDesign.TemplateList.maxScreenFraction).toInt(),
        NativePopupDesign.dp(NativePopupDesign.TemplateList.maxHeightDp, density)
      )

      val templateListScrollContainer = BoundedHeightScrollView(this, templateListMaxHeight).apply {
        isFillViewport = false
        isNestedScrollingEnabled = true
        keepParentFromInterceptingScrollableTouches()
        addView(
          templateListContent,
          ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          )
        )
      }

      fun showTemplatePickerState() {
        isGeneratedPromptState = false
        currentGeneratedPrompt = null
        currentGeneratedTemplate = null
        markCurrentPromptUnsaved(savePromptButton)
        title.text = getString(R.string.app_name)
        subtitle.text = getString(R.string.process_text_header_subtitle)
        previewScrollContainer.visibility = View.VISIBLE
        templateHeading.visibility = View.VISIBLE
        templateStorageNotice.visibility = if (shouldShowTemplateStorageNotice) View.VISIBLE else View.GONE
        emptyTemplateStateMessage.visibility = if (shouldShowEmptyTemplateState) View.VISIBLE else View.GONE
        templateListScrollContainer.visibility = if (shouldShowEmptyTemplateState) View.GONE else View.VISIBLE
        generatedPromptBackButton.visibility = View.GONE
        generatedPromptHeading.visibility = View.GONE
        generatedPromptSubheading.visibility = View.GONE
        generatedPromptPreview.text = ""
        generatedPromptPreviewScrollContainer.visibility = View.GONE
        handoffHeading.visibility = View.GONE
        noAiTargetsMessage.visibility = View.GONE
        chatGptRow.visibility = View.GONE
        claudeRow.visibility = View.GONE
        geminiRow.visibility = View.GONE
        bottomActionBar.visibility = View.GONE
        manageTemplatesButton.visibility = View.VISIBLE
        previewScrollContainer.post {
          (container.parent as? ScrollView)?.scrollTo(0, 0)
          templateListScrollContainer.scrollTo(0, 0)
        }
      }

      fun showGeneratedPromptState(template: PopupTemplate, generatedPrompt: String) {
        isGeneratedPromptState = true
        currentGeneratedPrompt = generatedPrompt
        currentGeneratedTemplate = template
        markCurrentPromptUnsaved(savePromptButton)
        title.text = getString(R.string.process_text_generated_prompt_heading)
        subtitle.text = getString(R.string.process_text_handoff_heading)
        previewScrollContainer.visibility = View.GONE
        templateHeading.visibility = View.GONE
        templateStorageNotice.visibility = View.GONE
        emptyTemplateStateMessage.visibility = View.GONE
        templateListScrollContainer.visibility = View.GONE
        generatedPromptBackButton.visibility = View.VISIBLE
        generatedPromptPreview.text = generatedPrompt
        generatedPromptHeading.text = template.title
        generatedPromptHeading.visibility = View.VISIBLE
        generatedPromptSubheading.visibility = View.VISIBLE
        generatedPromptPreviewScrollContainer.visibility = View.VISIBLE
        handoffHeading.visibility = View.VISIBLE
        noAiTargetsMessage.visibility = if (detectedAiTargets.isEmpty()) View.VISIBLE else View.GONE
        chatGptRow.visibility = if (detectedAiTargets.contains(AiTargetId.CHATGPT)) View.VISIBLE else View.GONE
        claudeRow.visibility = if (detectedAiTargets.contains(AiTargetId.CLAUDE)) View.VISIBLE else View.GONE
        geminiRow.visibility = if (detectedAiTargets.contains(AiTargetId.GEMINI)) View.VISIBLE else View.GONE
        bottomActionBar.visibility = View.VISIBLE
        manageTemplatesButton.visibility = View.GONE
        generatedPromptPreviewScrollContainer.post {
          (container.parent as? ScrollView)?.scrollTo(0, 0)
          generatedPromptPreviewScrollContainer.scrollTo(0, 0)
        }
      }

      navigateBackFromGeneratedPrompt = {
        showTemplatePickerState()
      }
      generatedPromptBackButton.setOnClickListener {
        showTemplatePickerState()
      }

      popupTemplates.forEachIndexed { index, template ->
        val templateRow = createTemplateRow(template, density) {
          val generatedPrompt = PromptTemplateRenderer.render(template.body, selectedText)
          showGeneratedPromptState(template, generatedPrompt)
        }

        templateListContent.addView(
          templateRow,
          LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          ).apply {
            if (index > 0) {
              topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowTopMarginDp, density)
            }
          }
        )
      }

      container.addView(
        templateListScrollContainer,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowTopMarginDp, density)
        }
      )

      container.addView(
        generatedPromptBackButton,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.generatedPromptHeadingTopMarginDp, density)
        }
      )

      container.addView(
        generatedPromptHeading,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.generatedPromptSubheadingTopMarginDp, density)
        }
      )

      container.addView(
        generatedPromptSubheading,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.generatedPromptSubheadingTopMarginDp, density)
        }
      )

      container.addView(
        generatedPromptPreviewScrollContainer,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.generatedPromptPreviewTopMarginDp, density)
        }
      )

      container.addView(
        handoffHeading,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.handoffHeadingTopMarginDp, density)
        }
      )

      container.addView(
        noAiTargetsMessage,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.handoffMessageTopMarginDp, density)
        }
      )

      listOf(chatGptRow, claudeRow, geminiRow).forEach { aiTargetRow ->
        container.addView(
          aiTargetRow,
          LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          ).apply {
            topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowTopMarginDp, density)
          }
        )
      }

      container.addView(
        bottomActionBar,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.bottomActionBarTopMarginDp, density)
        }
      )
    }

    container.addView(
      manageTemplatesButton,
      LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
      ).apply {
        topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.manageTemplatesButtonTopMarginDp, density)
      }
    )

    val scrollContainer = ScrollView(this).apply {
      addView(container)
    }

    setContentView(scrollContainer)
    configureDialogWindow(density)
  }

  @Deprecated("Deprecated in Android API; retained because app disables OnBackInvokedCallback.")
  override fun onBackPressed() {
    val navigateBack = navigateBackFromGeneratedPrompt
    if (isGeneratedPromptState && navigateBack != null) {
      navigateBack()
      return
    }

    finish()
  }

  private fun openTemplateManagement() {
    val launchIntent = Intent(this, MainActivity::class.java).apply {
      action = Intent.ACTION_MAIN
      addCategory(Intent.CATEGORY_LAUNCHER)
      addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }

    startActivity(launchIntent)
    finish()
  }

  private fun copyGeneratedPrompt(generatedPrompt: String?) {
    if (generatedPrompt.isNullOrBlank()) {
      Toast.makeText(this, R.string.process_text_copy_prompt_empty_feedback, Toast.LENGTH_SHORT).show()
      return
    }

    val clipboardManager = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    val clipData = ClipData.newPlainText(getString(R.string.process_text_clipboard_label), generatedPrompt)
    clipboardManager.setPrimaryClip(clipData)
    Toast.makeText(this, R.string.process_text_copy_prompt_success_feedback, Toast.LENGTH_SHORT).show()
  }

  private fun saveGeneratedPromptToHistory(
    template: PopupTemplate?,
    selectedText: String,
    generatedPrompt: String?
  ): PromptHistorySaveResult {
    if (template == null || generatedPrompt.isNullOrBlank()) {
      return PromptHistorySaveResult.InvalidPrompt
    }

    return SharedPromptHistoryStorage(this).savePromptHistory(
      PromptHistorySaveRequest(
        templateId = template.id,
        templateTitle = template.title,
        selectedText = selectedText,
        generatedPrompt = generatedPrompt,
        handoffTarget = null
      )
    )
  }

  private fun shareGeneratedPrompt(generatedPrompt: String?) {
    if (generatedPrompt.isNullOrBlank()) {
      Toast.makeText(this, R.string.process_text_share_prompt_empty_feedback, Toast.LENGTH_SHORT).show()
      return
    }

    val shareIntent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      putExtra(Intent.EXTRA_TEXT, generatedPrompt)
    }
    val chooserIntent = Intent.createChooser(shareIntent, getString(R.string.process_text_share_prompt_chooser_title))

    try {
      startActivity(chooserIntent)
    } catch (_: ActivityNotFoundException) {
      Toast.makeText(this, R.string.process_text_share_prompt_unavailable_feedback, Toast.LENGTH_SHORT).show()
    }
  }

  private fun handOffToChatGpt(generatedPrompt: String?) {
    if (generatedPrompt.isNullOrBlank()) {
      Toast.makeText(this, R.string.process_text_ai_target_empty_feedback, Toast.LENGTH_SHORT).show()
      return
    }

    copyPromptForHandoff(generatedPrompt)

    if (shareToChatGpt(generatedPrompt)) {
      Toast.makeText(this, R.string.process_text_chatgpt_copied_direct_feedback, Toast.LENGTH_LONG).show()
      return
    }

    if (openChatGpt()) {
      Toast.makeText(this, R.string.process_text_chatgpt_copied_opened_feedback, Toast.LENGTH_LONG).show()
    } else {
      Toast.makeText(this, R.string.process_text_chatgpt_unavailable_feedback, Toast.LENGTH_LONG).show()
    }
  }

  private fun shareToChatGpt(generatedPrompt: String): Boolean {
    val chatGptShareIntent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      putExtra(Intent.EXTRA_TEXT, generatedPrompt)
      setPackage(AiTargetPackages.CHATGPT)
    }

    if (chatGptShareIntent.resolveActivity(packageManager) == null) {
      return false
    }

    return try {
      startActivity(chatGptShareIntent)
      true
    } catch (_: ActivityNotFoundException) {
      false
    } catch (_: SecurityException) {
      false
    }
  }

  private fun copyPromptForHandoff(generatedPrompt: String) {
    val clipboardManager = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    val clipData = ClipData.newPlainText(getString(R.string.process_text_clipboard_label), generatedPrompt)
    clipboardManager.setPrimaryClip(clipData)
  }

  private fun openChatGpt(): Boolean {
    val launchIntent = packageManager.getLaunchIntentForPackage(AiTargetPackages.CHATGPT) ?: return false

    return try {
      startActivity(launchIntent)
      true
    } catch (_: ActivityNotFoundException) {
      false
    } catch (_: SecurityException) {
      false
    }
  }

  private fun showAiTargetPlaceholder(generatedPrompt: String?) {
    if (generatedPrompt.isNullOrBlank()) {
      Toast.makeText(this, R.string.process_text_ai_target_empty_feedback, Toast.LENGTH_SHORT).show()
      return
    }

    Toast.makeText(this, R.string.process_text_ai_target_coming_soon_feedback, Toast.LENGTH_SHORT).show()
  }

  private fun resolvePopupTemplatePickerContent(
    loadResult: PopupTemplateLoadResult
  ): PopupTemplatePickerContent {
    return when (loadResult) {
      is PopupTemplateLoadResult.Available -> PopupTemplatePickerContent(
        templates = loadResult.templates,
        shouldShowStorageNotice = false,
        shouldShowEmptyTemplateState = loadResult.templates.isEmpty()
      )

      PopupTemplateLoadResult.BootstrapFallback -> PopupTemplatePickerContent(
        templates = DefaultPopupTemplates.templates,
        shouldShowStorageNotice = false,
        shouldShowEmptyTemplateState = false
      )

      is PopupTemplateLoadResult.Unavailable -> PopupTemplatePickerContent(
        templates = DefaultPopupTemplates.templates,
        shouldShowStorageNotice = true,
        shouldShowEmptyTemplateState = false
      )
    }
  }

  private fun createTemplateStatusMessage(messageResId: Int, isVisible: Boolean): TextView {
    return TextView(this).apply {
      text = getString(messageResId)
      textSize = NativePopupDesign.Typography.subtitleTextSizeSp
      setTextColor(NativePopupDesign.Colors.subtitleText)
      gravity = Gravity.START
      visibility = if (isVisible) View.VISIBLE else View.GONE
    }
  }

  private fun createBottomActionButton(
    label: String,
    density: Float,
    isPrimary: Boolean,
    onClick: () -> Unit
  ): Button {
    val backgroundColor = if (isPrimary) {
      NativePopupDesign.Colors.bottomPrimaryActionBackground
    } else {
      NativePopupDesign.Colors.bottomSecondaryActionBackground
    }
    val strokeColor = if (isPrimary) {
      NativePopupDesign.Colors.bottomPrimaryActionStroke
    } else {
      NativePopupDesign.Colors.bottomSecondaryActionStroke
    }
    val textColor = if (isPrimary) {
      NativePopupDesign.Colors.bottomPrimaryActionText
    } else {
      NativePopupDesign.Colors.bottomSecondaryActionText
    }

    return Button(this).apply {
      text = label
      textSize = NativePopupDesign.Typography.actionTextSizeSp
      isAllCaps = false
      setTextColor(textColor)
      setPadding(
        NativePopupDesign.dp(NativePopupDesign.Spacing.bottomActionInnerPaddingHorizontalDp, density),
        NativePopupDesign.dp(NativePopupDesign.Spacing.bottomActionInnerPaddingVerticalDp, density),
        NativePopupDesign.dp(NativePopupDesign.Spacing.bottomActionInnerPaddingHorizontalDp, density),
        NativePopupDesign.dp(NativePopupDesign.Spacing.bottomActionInnerPaddingVerticalDp, density)
      )
      background = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        setColor(backgroundColor)
        setStroke(
          NativePopupDesign.dp(NativePopupDesign.Shape.bottomActionStrokeWidthDp, density),
          strokeColor
        )
        cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.bottomActionCornerRadiusDp, density)
      }
      setOnClickListener { onClick() }
    }
  }

  private fun createAiTargetRow(
    label: String,
    description: String,
    iconText: String,
    density: Float,
    onClick: () -> Unit
  ): LinearLayout {
    val rowPaddingHorizontal = NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowInnerPaddingHorizontalDp, density)
    val rowPaddingVertical = NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowInnerPaddingVerticalDp, density)

    val iconTile = TextView(this).apply {
      text = iconText
      textSize = NativePopupDesign.Typography.aiTargetRowIconTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      setTextColor(NativePopupDesign.Colors.aiTargetRowIconText)
      background = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        setColor(NativePopupDesign.Colors.aiTargetRowIconBackground)
        cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.aiTargetRowIconCornerRadiusDp, density)
      }
    }

    val title = TextView(this).apply {
      text = label
      textSize = NativePopupDesign.Typography.aiTargetRowTitleTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      setTextColor(NativePopupDesign.Colors.aiTargetRowTitleText)
      gravity = Gravity.START
      maxLines = 1
      ellipsize = TextUtils.TruncateAt.END
    }

    val body = TextView(this).apply {
      text = description
      textSize = NativePopupDesign.Typography.aiTargetRowDescriptionTextSizeSp
      setTextColor(NativePopupDesign.Colors.aiTargetRowDescriptionText)
      gravity = Gravity.START
      maxLines = 2
      ellipsize = TextUtils.TruncateAt.END
    }

    val textColumn = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_VERTICAL
      addView(
        title,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        )
      )
      addView(
        body,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowTextGapDp, density)
        }
      )
    }

    val chevron = TextView(this).apply {
      text = "›"
      textSize = NativePopupDesign.Typography.aiTargetRowChevronTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      setTextColor(NativePopupDesign.Colors.aiTargetRowChevronText)
    }

    return LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
      isClickable = true
      isFocusable = true
      setPadding(rowPaddingHorizontal, rowPaddingVertical, rowPaddingHorizontal, rowPaddingVertical)
      setOnClickListener { onClick() }
      background = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        setColor(NativePopupDesign.Colors.aiTargetRowBackground)
        setStroke(
          NativePopupDesign.dp(NativePopupDesign.Shape.aiTargetRowStrokeWidthDp, density),
          NativePopupDesign.Colors.aiTargetRowStroke
        )
        cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.aiTargetRowCornerRadiusDp, density)
      }
      addView(
        iconTile,
        LinearLayout.LayoutParams(
          NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowIconSizeDp, density),
          NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowIconSizeDp, density)
        )
      )
      addView(
        textColumn,
        LinearLayout.LayoutParams(
          0,
          ViewGroup.LayoutParams.WRAP_CONTENT,
          1f
        ).apply {
          leftMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowContentGapDp, density)
        }
      )
      addView(
        chevron,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.WRAP_CONTENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          leftMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.aiTargetRowChevronLeftMarginDp, density)
        }
      )
    }
  }

  private fun createTemplateRow(template: PopupTemplate, density: Float, onClick: () -> Unit): LinearLayout {
    val rowPaddingHorizontal = NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowInnerPaddingHorizontalDp, density)
    val rowPaddingVertical = NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowInnerPaddingVerticalDp, density)

    val iconTile = TextView(this).apply {
      text = template.toTemplateIconText()
      textSize = NativePopupDesign.Typography.templateRowIconTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      setTextColor(NativePopupDesign.Colors.templateRowIconText)
      background = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        setColor(NativePopupDesign.Colors.templateRowIconBackground)
        cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.templateRowIconCornerRadiusDp, density)
      }
    }

    val title = TextView(this).apply {
      text = template.title
      textSize = NativePopupDesign.Typography.templateRowTitleTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      setTextColor(NativePopupDesign.Colors.templateRowTitleText)
      gravity = Gravity.START
      maxLines = 1
      ellipsize = TextUtils.TruncateAt.END
    }

    val description = TextView(this).apply {
      text = template.body.toTemplateRowDescription(template.title)
      textSize = NativePopupDesign.Typography.templateRowDescriptionTextSizeSp
      setTextColor(NativePopupDesign.Colors.templateRowDescriptionText)
      gravity = Gravity.START
      maxLines = 1
      ellipsize = TextUtils.TruncateAt.END
    }

    val textColumn = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_VERTICAL
      addView(
        title,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        )
      )
      addView(
        description,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowTextGapDp, density)
        }
      )
    }

    val chevron = TextView(this).apply {
      text = "›"
      textSize = NativePopupDesign.Typography.templateRowChevronTextSizeSp
      typeface = Typeface.DEFAULT_BOLD
      gravity = Gravity.CENTER
      setTextColor(NativePopupDesign.Colors.templateRowChevronText)
    }

    return LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
      isClickable = true
      isFocusable = true
      setPadding(rowPaddingHorizontal, rowPaddingVertical, rowPaddingHorizontal, rowPaddingVertical)
      setOnClickListener { onClick() }
      background = GradientDrawable().apply {
        shape = GradientDrawable.RECTANGLE
        setColor(NativePopupDesign.Colors.templateRowBackground)
        setStroke(
          NativePopupDesign.dp(NativePopupDesign.Shape.templateRowStrokeWidthDp, density),
          NativePopupDesign.Colors.templateRowStroke
        )
        cornerRadius = NativePopupDesign.dpFloat(NativePopupDesign.Shape.templateRowCornerRadiusDp, density)
      }
      addView(
        iconTile,
        LinearLayout.LayoutParams(
          NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowIconSizeDp, density),
          NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowIconSizeDp, density)
        )
      )
      addView(
        textColumn,
        LinearLayout.LayoutParams(
          0,
          ViewGroup.LayoutParams.WRAP_CONTENT,
          1f
        ).apply {
          leftMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowContentGapDp, density)
        }
      )
      addView(
        chevron,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.WRAP_CONTENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          leftMargin = NativePopupDesign.dp(NativePopupDesign.Spacing.templateRowChevronLeftMarginDp, density)
        }
      )
    }
  }

  private fun String.toTemplateRowDescription(fallback: String): String {
    return lineSequence()
      .map { line -> line.replace("{{selection}}", "").trim() }
      .firstOrNull { line ->
        line.isNotBlank() && !line.equals("selected text:", ignoreCase = true)
      }
      ?: fallback
  }

  private fun PopupTemplate.toTemplateIconText(): String {
    val normalizedId = id.lowercase()
    val normalizedIdentity = "${normalizedId} ${title.lowercase()}"
    val isKnownDefaultTemplate = normalizedId.startsWith("default-") ||
      normalizedId in setOf("summarize", "simple_terms", "translate")

    if (!isKnownDefaultTemplate) {
      return "◇"
    }

    return when {
      normalizedIdentity.hasAnyTemplateKeyword("summarize", "summary") -> "Σ"
      normalizedIdentity.hasAnyTemplateKeyword("coding", "code") -> "</>"
      normalizedIdentity.hasAnyTemplateKeyword("study", "notes") -> "N"
      normalizedIdentity.hasAnyTemplateKeyword("simple", "explain", "terms") -> "?"
      normalizedIdentity.hasAnyTemplateKeyword("critique", "argument", "analyze", "analysis") -> "!"
      normalizedIdentity.hasAnyTemplateKeyword("translate", "translation") -> "⇄"
      normalizedIdentity.hasAnyTemplateKeyword("rewrite", "writing") -> "✎"
      normalizedIdentity.hasAnyTemplateKeyword("reply", "response") -> "↩"
      normalizedIdentity.hasAnyTemplateKeyword("history", "historical") -> "⌛"
      else -> "◇"
    }
  }

  private fun String.hasAnyTemplateKeyword(vararg keywords: String): Boolean {
    return keywords.any { keyword -> contains(keyword) }
  }

  private fun configureDialogWindow(density: Float) {
    val screenWidth = resources.displayMetrics.widthPixels
    val maxDialogWidth = NativePopupDesign.dp(NativePopupDesign.Dialog.maxWidthDp, density)
    val dialogWidth = minOf((screenWidth * NativePopupDesign.Dialog.widthScreenFraction).toInt(), maxDialogWidth)

    window?.apply {
      setGravity(Gravity.CENTER)
      setLayout(dialogWidth, ViewGroup.LayoutParams.WRAP_CONTENT)
      addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
      attributes = attributes.apply {
        dimAmount = NativePopupDesign.Dialog.dimAmount
      }
    }
  }

  private fun ScrollView.keepParentFromInterceptingScrollableTouches() {
    setOnTouchListener { view, event ->
      val canScroll = view.canScrollVertically(-1) || view.canScrollVertically(1)

      when (event.actionMasked) {
        MotionEvent.ACTION_DOWN,
        MotionEvent.ACTION_MOVE -> view.parent?.requestDisallowInterceptTouchEvent(canScroll)
        MotionEvent.ACTION_UP,
        MotionEvent.ACTION_CANCEL -> view.parent?.requestDisallowInterceptTouchEvent(false)
      }

      false
    }
  }

  private class BoundedHeightScrollView(
    context: Context,
    private val maxHeightPx: Int
  ) : ScrollView(context) {
    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
      val boundedHeightMeasureSpec = View.MeasureSpec.makeMeasureSpec(maxHeightPx, View.MeasureSpec.AT_MOST)
      super.onMeasure(widthMeasureSpec, boundedHeightMeasureSpec)
    }
  }
}

package com.promptactions.app

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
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
  private val hardcodedPopupTemplates = listOf(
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

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setFinishOnTouchOutside(true)

    val processTextState = intent.getProcessTextState()
    val selectedText = processTextState.selectedText
    val hasSelectedText = !selectedText.isNullOrBlank()

    val density = resources.displayMetrics.density
    val horizontalPadding = (24 * density).toInt()
    val verticalPadding = (28 * density).toInt()

    val containerBackground = GradientDrawable().apply {
      shape = GradientDrawable.RECTANGLE
      setColor(Color.WHITE)
      cornerRadius = 20 * density
    }

    val container = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL
      setPadding(horizontalPadding, verticalPadding, horizontalPadding, verticalPadding)
      background = containerBackground
      elevation = 12 * density
      layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
      )
    }

    val title = TextView(this).apply {
      text = getString(R.string.app_name)
      textSize = 24f
      gravity = Gravity.CENTER
    }

    val message = TextView(this).apply {
      text = if (hasSelectedText) {
        getString(R.string.process_text_received_message)
      } else {
        getString(R.string.process_text_empty_message)
      }
      textSize = 16f
      gravity = Gravity.CENTER
      setPadding(0, (12 * density).toInt(), 0, 0)
    }

    container.addView(
      title,
      LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
      )
    )
    container.addView(
      message,
      LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT
      )
    )

    if (hasSelectedText) {
      val preview = TextView(this).apply {
        text = selectedText
        textSize = 14f
        typeface = Typeface.MONOSPACE
        gravity = Gravity.START
      }

      val previewMaxHeight = minOf(
        (resources.displayMetrics.heightPixels * SELECTED_TEXT_PREVIEW_MAX_SCREEN_FRACTION).toInt(),
        (SELECTED_TEXT_PREVIEW_MAX_HEIGHT_DP * density).toInt()
      )

      val previewScrollContainer = BoundedHeightScrollView(this, previewMaxHeight).apply {
        setPadding((12 * density).toInt(), (12 * density).toInt(), (12 * density).toInt(), (12 * density).toInt())
        isFillViewport = false
        isNestedScrollingEnabled = true
        keepParentFromInterceptingScrollableTouches()
        background = GradientDrawable().apply {
          shape = GradientDrawable.RECTANGLE
          setColor(Color.rgb(246, 248, 250))
          cornerRadius = 12 * density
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
          topMargin = (16 * density).toInt()
        }
      )

      val templateHeading = TextView(this).apply {
        text = getString(R.string.process_text_template_heading)
        textSize = 16f
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.START
      }

      container.addView(
        templateHeading,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = (20 * density).toInt()
        }
      )

      val generatedPromptHeading = TextView(this).apply {
        text = getString(R.string.process_text_generated_prompt_heading)
        textSize = 16f
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.START
        visibility = View.GONE
      }

      val generatedPromptPreview = TextView(this).apply {
        textSize = 14f
        typeface = Typeface.MONOSPACE
        gravity = Gravity.START
      }

      val generatedPromptMaxHeight = minOf(
        (resources.displayMetrics.heightPixels * GENERATED_PROMPT_PREVIEW_MAX_SCREEN_FRACTION).toInt(),
        (GENERATED_PROMPT_PREVIEW_MAX_HEIGHT_DP * density).toInt()
      )

      val generatedPromptPreviewScrollContainer = BoundedHeightScrollView(this, generatedPromptMaxHeight).apply {
        setPadding((12 * density).toInt(), (12 * density).toInt(), (12 * density).toInt(), (12 * density).toInt())
        isFillViewport = false
        isNestedScrollingEnabled = true
        keepParentFromInterceptingScrollableTouches()
        visibility = View.GONE
        background = GradientDrawable().apply {
          shape = GradientDrawable.RECTANGLE
          setColor(Color.rgb(246, 248, 250))
          cornerRadius = 12 * density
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

      val handoffHeading = TextView(this).apply {
        text = getString(R.string.process_text_handoff_heading)
        textSize = 16f
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.START
        visibility = View.GONE
      }

      val detectedAiTargets = detectAvailableAiTargets()

      val noAiTargetsMessage = TextView(this).apply {
        text = getString(R.string.process_text_no_ai_targets_detected_message)
        textSize = 14f
        gravity = Gravity.START
        visibility = View.GONE
      }

      val chatGptButton = Button(this).apply {
        text = getString(R.string.process_text_handoff_chatgpt_action)
        textSize = 14f
        isAllCaps = false
        visibility = View.GONE
        setOnClickListener {
          handOffToChatGpt(currentGeneratedPrompt)
        }
      }

      val claudeButton = Button(this).apply {
        text = getString(R.string.process_text_handoff_claude_action)
        textSize = 14f
        isAllCaps = false
        visibility = View.GONE
        setOnClickListener {
          showAiTargetPlaceholder(currentGeneratedPrompt)
        }
      }

      val geminiButton = Button(this).apply {
        text = getString(R.string.process_text_handoff_gemini_action)
        textSize = 14f
        isAllCaps = false
        visibility = View.GONE
        setOnClickListener {
          showAiTargetPlaceholder(currentGeneratedPrompt)
        }
      }

      val copyPromptButton = Button(this).apply {
        text = getString(R.string.process_text_copy_prompt_action)
        textSize = 14f
        isAllCaps = false
        visibility = View.GONE
        setOnClickListener {
          copyGeneratedPrompt(currentGeneratedPrompt)
        }
      }

      val sharePromptButton = Button(this).apply {
        text = getString(R.string.process_text_share_prompt_action)
        textSize = 14f
        isAllCaps = false
        visibility = View.GONE
        setOnClickListener {
          shareGeneratedPrompt(currentGeneratedPrompt)
        }
      }

      val popupTemplates = SharedTemplateStorage(this).getPopupEnabledTemplates().ifEmpty { hardcodedPopupTemplates }

      popupTemplates.forEach { template ->
        val templateButton = Button(this).apply {
          text = template.title
          textSize = 14f
          isAllCaps = false
          setOnClickListener {
            val generatedPrompt = renderTemplate(template.body, selectedText)
            currentGeneratedPrompt = generatedPrompt
            generatedPromptPreview.text = generatedPrompt
            generatedPromptHeading.visibility = View.VISIBLE
            generatedPromptPreviewScrollContainer.visibility = View.VISIBLE
            handoffHeading.visibility = View.VISIBLE
            noAiTargetsMessage.visibility = if (detectedAiTargets.isEmpty()) View.VISIBLE else View.GONE
            chatGptButton.visibility = if (detectedAiTargets.contains(AiTargetId.CHATGPT)) View.VISIBLE else View.GONE
            claudeButton.visibility = if (detectedAiTargets.contains(AiTargetId.CLAUDE)) View.VISIBLE else View.GONE
            geminiButton.visibility = if (detectedAiTargets.contains(AiTargetId.GEMINI)) View.VISIBLE else View.GONE
            copyPromptButton.visibility = View.VISIBLE
            sharePromptButton.visibility = View.VISIBLE
          }
        }

        container.addView(
          templateButton,
          LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          ).apply {
            topMargin = (8 * density).toInt()
          }
        )
      }

      container.addView(
        generatedPromptHeading,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = (16 * density).toInt()
        }
      )

      container.addView(
        generatedPromptPreviewScrollContainer,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = (8 * density).toInt()
        }
      )

      container.addView(
        handoffHeading,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = (16 * density).toInt()
        }
      )

      container.addView(
        noAiTargetsMessage,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = (8 * density).toInt()
        }
      )

      listOf(chatGptButton, claudeButton, geminiButton, copyPromptButton, sharePromptButton).forEach { handoffButton ->
        container.addView(
          handoffButton,
          LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
          ).apply {
            topMargin = (8 * density).toInt()
          }
        )
      }
    }

    val scrollContainer = ScrollView(this).apply {
      addView(container)
    }

    setContentView(scrollContainer)
    configureDialogWindow(density)
  }

  @Deprecated("Deprecated in Android API; retained because app disables OnBackInvokedCallback.")
  override fun onBackPressed() {
    finish()
  }

  private data class ProcessTextState(
    val selectedText: String?,
    val isReadOnly: Boolean
  )

  private data class AiTarget(
    val id: AiTargetId,
    val packageName: String
  )

  private enum class AiTargetId {
    CHATGPT,
    CLAUDE,
    GEMINI
  }

  private fun Intent?.getProcessTextState(): ProcessTextState {
    return ProcessTextState(
      selectedText = this?.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString(),
      isReadOnly = this?.getBooleanExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, false) ?: false
    )
  }

  private fun renderTemplate(body: String, selectedText: String): String {
    return body.replace(SELECTION_PLACEHOLDER, selectedText)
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

  private fun detectAvailableAiTargets(): Set<AiTargetId> {
    return aiTargets
      .filter { aiTarget -> isAiTargetAvailable(aiTarget) }
      .map { aiTarget -> aiTarget.id }
      .toSet()
  }

  private fun isAiTargetAvailable(aiTarget: AiTarget): Boolean {
    return canLaunchPackage(aiTarget.packageName) || canShareToPackage(aiTarget.packageName)
  }

  private fun canLaunchPackage(packageName: String): Boolean {
    return packageManager.getLaunchIntentForPackage(packageName) != null
  }

  private fun canShareToPackage(packageName: String): Boolean {
    val shareIntent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      setPackage(packageName)
    }

    return shareIntent.resolveActivity(packageManager) != null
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
      setPackage(CHATGPT_PACKAGE_NAME)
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
    val launchIntent = packageManager.getLaunchIntentForPackage(CHATGPT_PACKAGE_NAME) ?: return false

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

  companion object {
    private const val CHATGPT_PACKAGE_NAME = "com.openai.chatgpt"
    private const val CLAUDE_PACKAGE_NAME = "com.anthropic.claude"
    private const val GEMINI_PACKAGE_NAME = "com.google.android.apps.bard"
    private const val SELECTION_PLACEHOLDER = "{{selection}}"
    private const val SELECTED_TEXT_PREVIEW_MAX_HEIGHT_DP = 160
    private const val SELECTED_TEXT_PREVIEW_MAX_SCREEN_FRACTION = 0.24f
    private const val GENERATED_PROMPT_PREVIEW_MAX_HEIGHT_DP = 180
    private const val GENERATED_PROMPT_PREVIEW_MAX_SCREEN_FRACTION = 0.28f

    private val aiTargets = listOf(
      AiTarget(AiTargetId.CHATGPT, CHATGPT_PACKAGE_NAME),
      AiTarget(AiTargetId.CLAUDE, CLAUDE_PACKAGE_NAME),
      AiTarget(AiTargetId.GEMINI, GEMINI_PACKAGE_NAME)
    )
  }

  private fun configureDialogWindow(density: Float) {
    val screenWidth = resources.displayMetrics.widthPixels
    val maxDialogWidth = (360 * density).toInt()
    val dialogWidth = minOf((screenWidth * 0.9f).toInt(), maxDialogWidth)

    window?.apply {
      setGravity(Gravity.CENTER)
      setLayout(dialogWidth, ViewGroup.LayoutParams.WRAP_CONTENT)
      addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
      attributes = attributes.apply {
        dimAmount = 0.32f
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

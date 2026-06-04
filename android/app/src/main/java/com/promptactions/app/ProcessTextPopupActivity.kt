package com.promptactions.app

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

class ProcessTextPopupActivity : Activity() {
  private val hardcodedPopupTemplates = listOf(
    PopupTemplate(id = "summarize", title = "Summarize"),
    PopupTemplate(id = "simple_terms", title = "Explain in simple terms"),
    PopupTemplate(id = "translate", title = "Translate")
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
        text = selectedText.toBoundedPreview()
        textSize = 14f
        typeface = Typeface.MONOSPACE
        gravity = Gravity.START
        maxLines = 6
        ellipsize = TextUtils.TruncateAt.END
        setPadding((12 * density).toInt(), (12 * density).toInt(), (12 * density).toInt(), (12 * density).toInt())
        background = GradientDrawable().apply {
          shape = GradientDrawable.RECTANGLE
          setColor(Color.rgb(246, 248, 250))
          cornerRadius = 12 * density
        }
      }

      container.addView(
        preview,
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

      val selectedTemplateFeedback = TextView(this).apply {
        textSize = 14f
        gravity = Gravity.CENTER
        visibility = View.GONE
      }

      hardcodedPopupTemplates.forEach { template ->
        val templateButton = Button(this).apply {
          text = template.title
          textSize = 14f
          isAllCaps = false
          setOnClickListener {
            selectedTemplateFeedback.text = getString(
              R.string.process_text_template_selected_message,
              template.title
            )
            selectedTemplateFeedback.visibility = View.VISIBLE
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
        selectedTemplateFeedback,
        LinearLayout.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
          topMargin = (12 * density).toInt()
        }
      )
    }

    setContentView(container)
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

  private data class PopupTemplate(
    val id: String,
    val title: String
  )

  private fun Intent?.getProcessTextState(): ProcessTextState {
    return ProcessTextState(
      selectedText = this?.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString(),
      isReadOnly = this?.getBooleanExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, false) ?: false
    )
  }

  private fun String.toBoundedPreview(): String {
    val maxPreviewLength = 280
    return if (length <= maxPreviewLength) {
      this
    } else {
      take(maxPreviewLength).trimEnd() + "…"
    }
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
}

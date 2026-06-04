package com.promptactions.app

import android.app.Activity
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView

class ProcessTextPopupActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setFinishOnTouchOutside(true)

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
      text = "Native popup shell"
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

    setContentView(container)
    configureDialogWindow(density)
  }

  @Deprecated("Deprecated in Android API; retained because app disables OnBackInvokedCallback.")
  override fun onBackPressed() {
    finish()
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

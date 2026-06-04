package com.promptactions.app

import android.app.Activity
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.widget.LinearLayout
import android.widget.TextView

class ProcessTextPopupActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val density = resources.displayMetrics.density
    val horizontalPadding = (24 * density).toInt()
    val verticalPadding = (28 * density).toInt()

    val container = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER_HORIZONTAL
      setPadding(horizontalPadding, verticalPadding, horizontalPadding, verticalPadding)
      layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT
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
  }
}

package com.promptactions.app

import android.graphics.Color

internal object NativePopupDesign {
  object Colors {
    val containerBackground: Int = Color.WHITE
    val previewBackground: Int = Color.rgb(246, 248, 250)
  }

  object Spacing {
    const val containerHorizontalPaddingDp = 24
    const val containerVerticalPaddingDp = 28
    const val messageTopPaddingDp = 12
    const val previewInnerPaddingDp = 12
    const val selectedTextPreviewTopMarginDp = 16
    const val templateHeadingTopMarginDp = 20
    const val templateButtonTopMarginDp = 8
    const val generatedPromptHeadingTopMarginDp = 16
    const val generatedPromptPreviewTopMarginDp = 8
    const val handoffHeadingTopMarginDp = 16
    const val handoffMessageTopMarginDp = 8
    const val handoffButtonTopMarginDp = 8
  }

  object Shape {
    const val containerCornerRadiusDp = 20
    const val previewCornerRadiusDp = 12
    const val containerElevationDp = 12
  }

  object Typography {
    const val titleTextSizeSp = 24f
    const val bodyTextSizeSp = 16f
    const val previewTextSizeSp = 14f
    const val actionTextSizeSp = 14f
  }

  object Preview {
    const val selectedTextMaxHeightDp = 160
    const val selectedTextMaxScreenFraction = 0.24f
    const val generatedPromptMaxHeightDp = 180
    const val generatedPromptMaxScreenFraction = 0.28f
  }

  object Dialog {
    const val maxWidthDp = 360
    const val widthScreenFraction = 0.9f
    const val dimAmount = 0.32f
  }

  fun dp(value: Int, density: Float): Int = (value * density).toInt()

  fun dpFloat(value: Int, density: Float): Float = value * density
}

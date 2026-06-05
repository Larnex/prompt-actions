package com.promptactions.app

import android.graphics.Color

internal object NativePopupDesign {
  object Colors {
    val containerBackground: Int = Color.WHITE
    val previewBackground: Int = Color.rgb(246, 248, 250)
    val generatedPromptCardBackground: Int = Color.rgb(248, 251, 255)
    val generatedPromptCardStroke: Int = Color.rgb(196, 218, 246)
    val generatedPromptCardText: Int = Color.rgb(15, 23, 42)
    val selectedTextCardBackground: Int = Color.rgb(241, 247, 255)
    val selectedTextCardStroke: Int = Color.rgb(199, 218, 244)
    val iconTileBackground: Int = Color.rgb(232, 239, 255)
    val iconTileText: Int = Color.rgb(50, 91, 191)
    val subtitleText: Int = Color.rgb(89, 99, 116)
    val templateRowBackground: Int = Color.rgb(250, 251, 253)
    val templateRowStroke: Int = Color.rgb(230, 235, 243)
    val templateRowTitleText: Int = Color.rgb(30, 41, 59)
    val templateRowDescriptionText: Int = Color.rgb(100, 116, 139)
    val templateRowChevronText: Int = Color.rgb(148, 163, 184)
    val templateRowIconBackground: Int = Color.rgb(239, 246, 255)
    val templateRowIconText: Int = Color.rgb(37, 99, 235)
    val aiTargetRowBackground: Int = Color.rgb(248, 250, 252)
    val aiTargetRowStroke: Int = Color.rgb(203, 213, 225)
    val aiTargetRowTitleText: Int = Color.rgb(15, 23, 42)
    val aiTargetRowDescriptionText: Int = Color.rgb(71, 85, 105)
    val aiTargetRowChevronText: Int = Color.rgb(100, 116, 139)
    val aiTargetRowIconBackground: Int = Color.rgb(237, 233, 254)
    val aiTargetRowIconText: Int = Color.rgb(109, 40, 217)
    val bottomPrimaryActionBackground: Int = Color.rgb(37, 99, 235)
    val bottomPrimaryActionStroke: Int = Color.rgb(37, 99, 235)
    val bottomPrimaryActionText: Int = Color.WHITE
    val bottomSecondaryActionBackground: Int = Color.rgb(255, 255, 255)
    val bottomSecondaryActionStroke: Int = Color.rgb(203, 213, 225)
    val bottomSecondaryActionText: Int = Color.rgb(37, 99, 235)
    val manageTemplatesButtonBackground: Int = Color.rgb(255, 255, 255)
    val manageTemplatesButtonStroke: Int = Color.rgb(203, 213, 225)
    val manageTemplatesButtonText: Int = Color.rgb(37, 99, 235)
  }

  object Spacing {
    const val containerHorizontalPaddingDp = 22
    const val containerVerticalPaddingDp = 24
    const val headerGapDp = 12
    const val iconTileSizeDp = 44
    const val iconTileInnerPaddingDp = 8
    const val messageTopPaddingDp = 12
    const val previewInnerPaddingDp = 11
    const val selectedTextPreviewTopMarginDp = 14
    const val templateHeadingTopMarginDp = 18
    const val templateRowTopMarginDp = 8
    const val templateRowInnerPaddingHorizontalDp = 12
    const val templateRowInnerPaddingVerticalDp = 10
    const val templateRowContentGapDp = 10
    const val templateRowTextGapDp = 2
    const val templateRowIconSizeDp = 32
    const val templateRowChevronLeftMarginDp = 8
    const val generatedPromptHeadingTopMarginDp = 18
    const val generatedPromptSubheadingTopMarginDp = 4
    const val generatedPromptPreviewTopMarginDp = 12
    const val handoffHeadingTopMarginDp = 16
    const val handoffMessageTopMarginDp = 8
    const val aiTargetRowTopMarginDp = 8
    const val aiTargetRowInnerPaddingHorizontalDp = 12
    const val aiTargetRowInnerPaddingVerticalDp = 10
    const val aiTargetRowContentGapDp = 10
    const val aiTargetRowTextGapDp = 2
    const val aiTargetRowIconSizeDp = 32
    const val aiTargetRowChevronLeftMarginDp = 8
    const val bottomActionBarTopMarginDp = 14
    const val bottomActionGapDp = 10
    const val bottomActionInnerPaddingHorizontalDp = 12
    const val bottomActionInnerPaddingVerticalDp = 10
    const val manageTemplatesButtonTopMarginDp = 14
  }

  object Shape {
    const val containerCornerRadiusDp = 20
    const val previewCornerRadiusDp = 12
    const val selectedTextCardStrokeWidthDp = 1
    const val generatedPromptCardStrokeWidthDp = 1
    const val templateRowStrokeWidthDp = 1
    const val iconTileCornerRadiusDp = 14
    const val templateRowCornerRadiusDp = 12
    const val templateRowIconCornerRadiusDp = 10
    const val aiTargetRowStrokeWidthDp = 1
    const val aiTargetRowCornerRadiusDp = 12
    const val aiTargetRowIconCornerRadiusDp = 10
    const val bottomActionStrokeWidthDp = 1
    const val bottomActionCornerRadiusDp = 12
    const val manageTemplatesButtonStrokeWidthDp = 1
    const val manageTemplatesButtonCornerRadiusDp = 12
    const val containerElevationDp = 12
  }

  object Typography {
    const val titleTextSizeSp = 24f
    const val bodyTextSizeSp = 16f
    const val subtitleTextSizeSp = 14f
    const val previewTextSizeSp = 14f
    const val actionTextSizeSp = 14f
    const val templateRowTitleTextSizeSp = 15f
    const val templateRowDescriptionTextSizeSp = 12f
    const val templateRowIconTextSizeSp = 14f
    const val templateRowChevronTextSizeSp = 20f
    const val aiTargetRowTitleTextSizeSp = 15f
    const val aiTargetRowDescriptionTextSizeSp = 12f
    const val aiTargetRowIconTextSizeSp = 14f
    const val aiTargetRowChevronTextSizeSp = 20f
    const val iconTextSizeSp = 20f
  }

  object Preview {
    const val selectedTextMaxHeightDp = 160
    const val selectedTextMaxScreenFraction = 0.24f
    const val generatedPromptMaxHeightDp = 220
    const val generatedPromptMaxScreenFraction = 0.32f
  }

  object TemplateList {
    const val maxHeightDp = 300
    const val maxScreenFraction = 0.36f
  }

  object Dialog {
    const val maxWidthDp = 348
    const val widthScreenFraction = 0.88f
    const val dimAmount = 0.32f
  }

  fun dp(value: Int, density: Float): Int = (value * density).toInt()

  fun dpFloat(value: Int, density: Float): Float = value * density
}

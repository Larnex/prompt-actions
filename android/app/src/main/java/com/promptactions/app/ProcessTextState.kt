package com.promptactions.app

import android.content.Intent

internal data class ProcessTextState(
  val selectedText: String?,
  val isReadOnly: Boolean
)

internal fun Intent?.getProcessTextState(): ProcessTextState {
  return ProcessTextState(
    selectedText = this?.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString(),
    isReadOnly = this?.getBooleanExtra(Intent.EXTRA_PROCESS_TEXT_READONLY, false) ?: false
  )
}

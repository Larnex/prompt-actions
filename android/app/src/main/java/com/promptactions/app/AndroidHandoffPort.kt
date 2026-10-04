package com.promptactions.app

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent

class AndroidHandoffPort(private val activity: Activity) : HandoffPort {
  override fun copy(text: String) {
    val clipboardManager = activity.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    val clipData = ClipData.newPlainText(activity.getString(R.string.process_text_clipboard_label), text)
    clipboardManager.setPrimaryClip(clipData)
  }

  override fun tryShare(packageName: String, text: String): Boolean {
    val shareIntent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      putExtra(Intent.EXTRA_TEXT, text)
      setPackage(packageName)
    }

    if (shareIntent.resolveActivity(activity.packageManager) == null) {
      return false
    }

    return tryStart(shareIntent)
  }

  override fun tryLaunch(packageName: String): Boolean {
    val launchIntent = activity.packageManager.getLaunchIntentForPackage(packageName) ?: return false

    return tryStart(launchIntent)
  }

  private fun tryStart(intent: Intent): Boolean {
    return try {
      activity.startActivity(intent)
      true
    } catch (_: ActivityNotFoundException) {
      false
    } catch (_: SecurityException) {
      false
    }
  }
}

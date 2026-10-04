package com.promptactions.app

import android.app.Activity
import android.app.Application
import android.content.ActivityNotFoundException
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.ActivityInfo
import android.content.pm.ResolveInfo
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(application = Application::class, sdk = [35])
class AndroidHandoffPortTest {
  private val targetPackage = "com.example.ai"

  @Test
  fun copiesToTheClipboardAndStartsTheShareThenLaunchActivities() {
    val activity = Robolectric.buildActivity(Activity::class.java).setup().get()
    val port = AndroidHandoffPort(activity)
    val clipboardManager = activity.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

    assertFalse(port.tryShare(targetPackage, "Prompt"))
    assertFalse(port.tryLaunch(targetPackage))
    assertNull(shadowOf(activity).peekNextStartedActivity())

    port.copy("Prompt")

    assertEquals("Prompt", clipboardManager.primaryClip?.getItemAt(0)?.text?.toString())
    assertEquals(
      activity.getString(R.string.process_text_clipboard_label),
      clipboardManager.primaryClip?.description?.label
    )

    markPackageShareableAndLaunchable()

    assertTrue(port.tryShare(targetPackage, "Prompt"))
    val shareIntent = shadowOf(activity).nextStartedActivity
    assertEquals(Intent.ACTION_SEND, shareIntent.action)
    assertEquals(targetPackage, shareIntent.`package`)
    assertEquals("text/plain", shareIntent.type)
    assertEquals("Prompt", shareIntent.getStringExtra(Intent.EXTRA_TEXT))

    assertTrue(port.tryLaunch(targetPackage))
    val launchIntent = shadowOf(activity).nextStartedActivity
    assertEquals(Intent.ACTION_MAIN, launchIntent.action)
    assertEquals(targetPackage, launchIntent.`package`)
  }

  @Test
  fun reportsCouldNotStartWhenStartingTheActivityThrows() {
    markPackageShareableAndLaunchable()

    listOf(ActivityNotFoundException(), SecurityException()).forEach { failure ->
      val activity = Robolectric.buildActivity(FailingStartActivity::class.java).setup().get()
      activity.failure = failure
      val port = AndroidHandoffPort(activity)

      assertFalse(port.tryShare(targetPackage, "Prompt"))
      assertFalse(port.tryLaunch(targetPackage))
      assertEquals(2, activity.startAttempts)
    }
  }

  class FailingStartActivity : Activity() {
    lateinit var failure: RuntimeException
    var startAttempts = 0

    override fun startActivity(intent: Intent) {
      startAttempts += 1
      throw failure
    }
  }

  private fun markPackageShareableAndLaunchable() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val resolveInfo = ResolveInfo().apply {
      activityInfo = ActivityInfo().apply {
        packageName = targetPackage
        name = "$targetPackage.MainActivity"
      }
    }
    val launchIntent = Intent(Intent.ACTION_MAIN).apply {
      addCategory(Intent.CATEGORY_LAUNCHER)
      setPackage(targetPackage)
    }
    val shareIntent = Intent(Intent.ACTION_SEND).apply {
      type = "text/plain"
      setPackage(targetPackage)
    }

    shadowOf(context.packageManager).addResolveInfoForIntent(launchIntent, resolveInfo)
    shadowOf(context.packageManager).addResolveInfoForIntent(shareIntent, resolveInfo)
  }
}

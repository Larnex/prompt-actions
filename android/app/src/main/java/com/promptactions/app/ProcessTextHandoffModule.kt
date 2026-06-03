package com.promptactions.app

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

class ProcessTextHandoffModule(
  private val reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {
  private var listenerCount = 0

  init {
    activeModule = this
  }

  override fun getName(): String = MODULE_NAME

  @ReactMethod
  fun getInitialHandoff(promise: Promise) {
    val handoff = latestHandoff
    if (handoff == null) {
      promise.resolve(null)
      return
    }

    promise.resolve(handoff.toWritableMap())
  }

  @ReactMethod
  fun addListener(eventName: String) {
    listenerCount += 1
  }

  @ReactMethod
  fun removeListeners(count: Int) {
    listenerCount = maxOf(0, listenerCount - count)
  }

  override fun invalidate() {
    if (activeModule === this) {
      activeModule = null
    }
    super.invalidate()
  }

  private fun emitHandoff(handoff: ProcessTextHandoff) {
    if (listenerCount <= 0) {
      return
    }

    reactContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit(EVENT_NAME, handoff.toWritableMap())
  }

  private fun ProcessTextHandoff.toWritableMap(): WritableMap = Arguments.createMap().apply {
    putString("selectedText", selectedText)
    putBoolean("isReadOnly", isReadOnly)
    putString("receivedAt", receivedAt)
    putString("source", SOURCE)
  }

  companion object {
    const val MODULE_NAME = "ProcessTextHandoff"
    const val EVENT_NAME = "ProcessTextHandoffReceived"
    private const val SOURCE = "android-process-text"

    private var latestHandoff: ProcessTextHandoff? = null
    private var activeModule: ProcessTextHandoffModule? = null

    fun setLatestHandoff(selectedText: String, isReadOnly: Boolean) {
      val handoff = ProcessTextHandoff(
        selectedText = selectedText,
        isReadOnly = isReadOnly,
        receivedAt = nowIsoString()
      )
      latestHandoff = handoff
      activeModule?.emitHandoff(handoff)
    }

    private fun nowIsoString(): String {
      val formatter = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US)
      formatter.timeZone = TimeZone.getTimeZone("UTC")
      return formatter.format(Date())
    }
  }
}

private data class ProcessTextHandoff(
  val selectedText: String,
  val isReadOnly: Boolean,
  val receivedAt: String
)

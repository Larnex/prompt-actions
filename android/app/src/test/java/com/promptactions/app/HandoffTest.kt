package com.promptactions.app

import org.junit.Assert.assertEquals
import org.junit.Test

class HandoffTest {
  private class RecordingHandoffPort(
    private val canShare: Boolean = false,
    private val canLaunch: Boolean = false
  ) : HandoffPort {
    val calls = mutableListOf<String>()

    override fun copy(text: String) {
      calls += "copy($text)"
    }

    override fun tryShare(packageName: String, text: String): Boolean {
      calls += "tryShare($packageName, $text)"
      return canShare
    }

    override fun tryLaunch(packageName: String): Boolean {
      calls += "tryLaunch($packageName)"
      return canLaunch
    }
  }

  @Test
  fun blankPromptIsEmptyPromptAndTouchesNothing() {
    listOf(null, "", "   ").forEach { prompt ->
      val port = RecordingHandoffPort(canShare = true, canLaunch = true)

      val outcome = handOff(prompt, "com.example.ai", port)

      assertEquals(HandoffOutcome.EmptyPrompt, outcome)
      assertEquals(emptyList<String>(), port.calls)
    }
  }

  @Test
  fun copiesThenSharesDirectlyWithoutLaunching() {
    val port = RecordingHandoffPort(canShare = true, canLaunch = true)

    val outcome = handOff("Prompt", "com.example.ai", port)

    assertEquals(HandoffOutcome.SharedDirect, outcome)
    assertEquals(listOf("copy(Prompt)", "tryShare(com.example.ai, Prompt)"), port.calls)
  }

  @Test
  fun copiesThenFallsBackToLaunchingWhenShareCannotStart() {
    val port = RecordingHandoffPort(canShare = false, canLaunch = true)

    val outcome = handOff("Prompt", "com.example.ai", port)

    assertEquals(HandoffOutcome.OpenedOnly, outcome)
    assertEquals(
      listOf("copy(Prompt)", "tryShare(com.example.ai, Prompt)", "tryLaunch(com.example.ai)"),
      port.calls
    )
  }

  @Test
  fun copiesThenReportsUnavailableWhenNeitherShareNorLaunchCanStart() {
    val port = RecordingHandoffPort(canShare = false, canLaunch = false)

    val outcome = handOff("Prompt", "com.example.ai", port)

    assertEquals(HandoffOutcome.Unavailable, outcome)
    assertEquals(
      listOf("copy(Prompt)", "tryShare(com.example.ai, Prompt)", "tryLaunch(com.example.ai)"),
      port.calls
    )
  }
}

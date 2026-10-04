package com.promptactions.app

sealed interface HandoffOutcome {
  data object EmptyPrompt : HandoffOutcome
  data object SharedDirect : HandoffOutcome
  data object OpenedOnly : HandoffOutcome
  data object Unavailable : HandoffOutcome
}

interface HandoffPort {
  fun copy(text: String)

  // For both try methods, false means "could not start", not "not installed".
  fun tryShare(packageName: String, text: String): Boolean

  fun tryLaunch(packageName: String): Boolean
}

fun handOff(generatedPrompt: String?, packageName: String, port: HandoffPort): HandoffOutcome {
  if (generatedPrompt.isNullOrBlank()) {
    return HandoffOutcome.EmptyPrompt
  }

  port.copy(generatedPrompt)

  if (port.tryShare(packageName, generatedPrompt)) {
    return HandoffOutcome.SharedDirect
  }

  return if (port.tryLaunch(packageName)) {
    HandoffOutcome.OpenedOnly
  } else {
    HandoffOutcome.Unavailable
  }
}

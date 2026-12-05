package expo.modules.metronome

import android.util.Log
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.ScheduledFuture
import java.util.concurrent.TimeUnit

private const val ON_BEAT = "onBeat"
private const val ON_ENDED = "onEnded"
private const val ON_INTERRUPTED = "onInterrupted"
private const val ON_ERROR = "onError"
private const val TAG = "Metronome"

// How often due beats are forwarded to JavaScript. Only the visual indicator
// depends on it: the sound is scheduled by the audio thread, to the frame.
private const val POLL_INTERVAL_MICROS = 2_000L

// How long OnDestroy waits for a poll in progress before freeing the engine.
private const val SHUTDOWN_TIMEOUT_MILLIS = 500L

/**
 * The click engine for JavaScript. The sound never waits for JavaScript:
 * JavaScript sends commands, and receives events when each click is heard.
 */
class MetronomeModule : Module() {
  private val handle: Long by lazy { NativeEngine.create() }
  private val poller: ScheduledExecutorService = Executors.newSingleThreadScheduledExecutor()
  private var polling: ScheduledFuture<*>? = null

  override fun definition() = ModuleDefinition {
    Name("Metronome")

    Events(ON_BEAT, ON_ENDED, ON_INTERRUPTED, ON_ERROR)

    Function("start") { pulsesPerMinute: Double, accents: List<Int>, bars: Int, sequence: Int ->
      val started = NativeEngine.start(handle, pulsesPerMinute, accents.toIntArray(), bars, sequence)
      if (started) startPolling()
      started
    }

    Function("update") { pulsesPerMinute: Double, accents: List<Int>, sequence: Int ->
      NativeEngine.update(handle, pulsesPerMinute, accents.toIntArray(), sequence)
    }

    Function("stop") {
      stopPolling()
      NativeEngine.stop(handle)
    }

    Function("getStats") {
      val s = NativeEngine.stats(handle)
      mapOf(
        "beats" to s[0],
        "lastDeviationMs" to s[1],
        "maxDeviationMs" to s[2],
        "elapsedSeconds" to s[3],
        "xruns" to s[4],
        "outputLatencyMs" to s[5],
        "sampleRate" to s[6],
        "framesPerBurst" to s[7],
        "lowLatency" to (s[8] > 0.0),
        "exclusive" to (s[9] > 0.0),
        "timestamped" to (s[10] > 0.0),
      )
    }

    OnDestroy {
      stopPolling()
      poller.shutdownNow()
      // A poll already running still uses the engine: free it only after the
      // poller has finished. If it does not finish in time, leaking the engine
      // is safer than freeing memory another thread is reading.
      if (poller.awaitTermination(SHUTDOWN_TIMEOUT_MILLIS, TimeUnit.MILLISECONDS)) {
        NativeEngine.destroy(handle)
      }
    }
  }

  @Synchronized
  private fun startPolling() {
    if (polling != null) return
    polling = poller.scheduleWithFixedDelay(::pollOnce, 0, POLL_INTERVAL_MICROS, TimeUnit.MICROSECONDS)
  }

  @Synchronized
  private fun stopPolling() {
    polling?.cancel(false)
    polling = null
  }

  // An exception escaping a scheduled task cancels it without a word: beats,
  // the end of the count-in and interruptions would stop reaching JavaScript
  // while the screen still shows the click playing. Stop and say so instead.
  private fun pollOnce() {
    try {
      forwardDueEvents()
    } catch (error: Throwable) {
      // CORE-LOG-001: the cause, for the manual tests on the phone.
      Log.e(TAG, "poll failed, click stopped", error)
      stopPolling()
      runCatching { NativeEngine.stop(handle) }
      runCatching { sendEvent(ON_ERROR, emptyMap<String, Any>()) }
    }
  }

  private fun forwardDueEvents() {
    val flat = NativeEngine.poll(handle, System.nanoTime())
    var i = 0
    while (i + NativeEngine.EVENT_FIELDS <= flat.size) {
      when (flat[i].toInt()) {
        NativeEngine.TYPE_BEAT -> sendEvent(
          ON_BEAT,
          mapOf(
            "bar" to flat[i + 1].toInt(),
            "pulseInBar" to flat[i + 2].toInt(),
            "accent" to flat[i + 3].toInt(),
            "pulseIndex" to flat[i + 4].toInt(),
            "sequence" to flat[i + 5].toInt(),
          ),
        )
        // The engine has already stopped itself (see OboeEngine::poll).
        NativeEngine.TYPE_ENDED -> sendEvent(ON_ENDED, mapOf("sequence" to flat[i + 5].toInt()))
        NativeEngine.TYPE_INTERRUPTED -> sendEvent(ON_INTERRUPTED, emptyMap<String, Any>())
      }
      i += NativeEngine.EVENT_FIELDS
    }
    stopPollingIfIdle()
  }

  // Polling stops when no run is left. The check and the cancel share the
  // lock of startPolling, and `start` starts the engine before startPolling:
  // a start in between either keeps polling alive or schedules it again.
  @Synchronized
  private fun stopPollingIfIdle() {
    if (!NativeEngine.isActive(handle)) stopPolling()
  }
}

package expo.modules.metronome

/** JNI entry points of the native click engine (see src/main/cpp/jni.cpp). */
internal object NativeEngine {
  const val EVENT_FIELDS = 6
  const val TYPE_BEAT = 0
  const val TYPE_ENDED = 1
  const val TYPE_INTERRUPTED = 2

  init {
    System.loadLibrary("metronome")
  }

  external fun create(): Long
  external fun destroy(handle: Long)
  external fun start(
    handle: Long,
    pulsesPerMinute: Double,
    accents: IntArray,
    bars: Int,
    sequence: Int,
  ): Boolean
  external fun update(handle: Long, pulsesPerMinute: Double, accents: IntArray, sequence: Int): Boolean
  external fun stop(handle: Long)
  external fun isActive(handle: Long): Boolean
  external fun poll(handle: Long, nowNanos: Long): DoubleArray
  external fun stats(handle: Long): DoubleArray
}

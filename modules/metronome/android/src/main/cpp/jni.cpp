// JNI bridge between NativeEngine.kt and OboeEngine.
#include <jni.h>

#include <vector>

#include "OboeEngine.h"

using metronome::Accent;
using metronome::DueEvent;
using metronome::isPlayable;
using metronome::kMaxPulsesPerBar;
using metronome::OboeEngine;
using metronome::Pattern;

namespace {

constexpr int32_t kEventFields = 6;
constexpr int32_t kInterruptedType = 2;
constexpr int32_t kStatsFields = 11;

OboeEngine* engineOf(jlong handle) { return reinterpret_cast<OboeEngine*>(handle); }

// Returns false for a pattern the scheduler cannot play.
bool readPattern(JNIEnv* env, jdouble pulsesPerMinute, jintArray accents, Pattern& pattern) {
  const jsize count = env->GetArrayLength(accents);
  if (count <= 0 || count > kMaxPulsesPerBar) {
    return false;
  }
  std::vector<jint> values(static_cast<size_t>(count));
  env->GetIntArrayRegion(accents, 0, count, values.data());
  pattern.pulsesPerMinute = pulsesPerMinute;
  pattern.pulsesPerBar = count;
  for (jsize i = 0; i < count; ++i) {
    const jint value = values[static_cast<size_t>(i)];
    if (value < static_cast<jint>(Accent::Normal) || value > static_cast<jint>(Accent::Strong)) {
      return false;
    }
    pattern.accents[static_cast<size_t>(i)] = static_cast<Accent>(value);
  }
  // Rejects NaN, infinite and out-of-range tempos (CORE-CONTRACT-001).
  return isPlayable(pattern);
}

}  // namespace

extern "C" {

JNIEXPORT jlong JNICALL
Java_expo_modules_metronome_NativeEngine_create(JNIEnv* /*env*/, jobject /*thiz*/) {
  return reinterpret_cast<jlong>(new OboeEngine());
}

JNIEXPORT void JNICALL
Java_expo_modules_metronome_NativeEngine_destroy(JNIEnv* /*env*/, jobject /*thiz*/, jlong handle) {
  delete engineOf(handle);
}

JNIEXPORT jboolean JNICALL
Java_expo_modules_metronome_NativeEngine_start(JNIEnv* env, jobject /*thiz*/, jlong handle,
                                               jdouble pulsesPerMinute, jintArray accents,
                                               jint bars, jint sequence) {
  Pattern pattern;
  if (bars < 0 || !readPattern(env, pulsesPerMinute, accents, pattern)) {
    return JNI_FALSE;
  }
  return engineOf(handle)->start(pattern, bars, sequence) ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT jboolean JNICALL
Java_expo_modules_metronome_NativeEngine_update(JNIEnv* env, jobject /*thiz*/, jlong handle,
                                                jdouble pulsesPerMinute, jintArray accents,
                                                jint sequence) {
  Pattern pattern;
  if (!readPattern(env, pulsesPerMinute, accents, pattern)) {
    return JNI_FALSE;
  }
  return engineOf(handle)->update(pattern, sequence) ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT jboolean JNICALL
Java_expo_modules_metronome_NativeEngine_isActive(JNIEnv* /*env*/, jobject /*thiz*/,
                                                  jlong handle) {
  return engineOf(handle)->isActive() ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT void JNICALL
Java_expo_modules_metronome_NativeEngine_stop(JNIEnv* /*env*/, jobject /*thiz*/, jlong handle) {
  engineOf(handle)->stop();
}

// Flattened events: [type, bar, pulseInBar, accent, pulseIndex, sequence] per event.
JNIEXPORT jdoubleArray JNICALL
Java_expo_modules_metronome_NativeEngine_poll(JNIEnv* env, jobject /*thiz*/, jlong handle,
                                              jlong nowNanos) {
  bool interrupted = false;
  const std::vector<DueEvent> due = engineOf(handle)->poll(nowNanos, interrupted);
  std::vector<jdouble> flat;
  if (interrupted) {
    flat = {kInterruptedType, 0, 0, 0, 0, 0};
  }
  for (const auto& event : due) {
    flat.push_back(static_cast<jdouble>(event.type));
    flat.push_back(event.bar);
    flat.push_back(event.pulseInBar);
    flat.push_back(static_cast<jdouble>(event.accent));
    flat.push_back(static_cast<jdouble>(event.pulseIndex));
    flat.push_back(static_cast<jdouble>(event.sequence));
  }
  const auto size = static_cast<jsize>(flat.size());
  jdoubleArray result = env->NewDoubleArray(size);
  env->SetDoubleArrayRegion(result, 0, size, flat.data());
  static_assert(kEventFields == 6, "keep NativeEngine.kt in step");
  return result;
}

JNIEXPORT jdoubleArray JNICALL
Java_expo_modules_metronome_NativeEngine_stats(JNIEnv* env, jobject /*thiz*/, jlong handle) {
  const auto s = engineOf(handle)->stats();
  const jdouble values[kStatsFields] = {
      static_cast<jdouble>(s.beats), s.lastDeviationMs, s.maxDeviationMs, s.elapsedSeconds,
      static_cast<jdouble>(s.xruns), s.outputLatencyMs, static_cast<jdouble>(s.sampleRate),
      static_cast<jdouble>(s.framesPerBurst), s.lowLatency ? 1.0 : 0.0,
      s.exclusive ? 1.0 : 0.0, s.timestamped ? 1.0 : 0.0};
  jdoubleArray result = env->NewDoubleArray(kStatsFields);
  env->SetDoubleArrayRegion(result, 0, kStatsFields, values);
  return result;
}

}  // extern "C"

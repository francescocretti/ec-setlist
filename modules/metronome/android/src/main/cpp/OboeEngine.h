// Android audio output for the click scheduler, on Oboe (AAudio when present).
#pragma once

#include <oboe/Oboe.h>

#include <atomic>
#include <cstdint>
#include <deque>
#include <memory>
#include <mutex>
#include <vector>

#include "core/ClickScheduler.h"

namespace metronome {

// An event ready for the user interface, at the time it is heard.
struct DueEvent {
  EventType type;
  int32_t bar;
  int32_t pulseInBar;
  Accent accent;
  int64_t pulseIndex;
  int64_t sequence;  // the pattern this beat plays
};

struct Stats {
  int64_t beats = 0;
  double lastDeviationMs = 0.0;
  double maxDeviationMs = 0.0;
  double elapsedSeconds = 0.0;
  int32_t xruns = 0;
  double outputLatencyMs = -1.0;
  int32_t sampleRate = 0;
  int32_t framesPerBurst = 0;
  bool lowLatency = false;
  bool exclusive = false;
  bool timestamped = false;
};

class OboeEngine : public oboe::AudioStreamDataCallback,
                   public oboe::AudioStreamErrorCallback {
 public:
  ~OboeEngine() override;

  bool start(const Pattern& pattern, int32_t bars, int64_t sequence);
  bool update(const Pattern& pattern, int64_t sequence);
  void stop();

  // Poll thread: events whose sound reaches the output at or before nowNanos
  // (CLOCK_MONOTONIC). `interrupted` turns true once if the output device was
  // lost, for example headphones unplugged.
  // When the count-in of the current run ends, the engine stops itself here,
  // under the same lock as start(): a start that comes in between is never
  // stopped by the end of the run it replaced.
  std::vector<DueEvent> poll(int64_t nowNanos, bool& interrupted);
  // True while a run is playing or about to play.
  bool isActive();
  Stats stats();

  oboe::DataCallbackResult onAudioReady(oboe::AudioStream* stream, void* audioData,
                                        int32_t numFrames) override;
  void onErrorAfterClose(oboe::AudioStream* stream, oboe::Result error) override;

 private:
  bool openStream();
  void closeStream();
  int64_t presentationNanos(int64_t frame, int64_t nowNanos);
  void measure(const Event& event, int64_t presentedAt);

  std::mutex mutex_;
  std::shared_ptr<oboe::AudioStream> stream_;
  std::unique_ptr<ClickScheduler> scheduler_;
  std::atomic<bool> disconnected_{false};

  // Poll-thread state, guarded by mutex_.
  std::deque<std::pair<Event, int64_t>> waiting_;
  int64_t run_ = 0;  // the current start; events of earlier runs are dropped
  double pulsesPerMinute_ = 0.0;
  bool measuring_ = false;
  int64_t firstPulse_ = 0;
  int64_t firstNanos_ = 0;
  Stats stats_{};
};

}  // namespace metronome

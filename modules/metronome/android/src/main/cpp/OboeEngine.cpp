#include "OboeEngine.h"

#include <android/log.h>

#include <cmath>
#include <ctime>

namespace metronome {

namespace {
constexpr double kNanosPerSecond = 1e9;
constexpr double kNanosPerMillisecond = 1e6;
constexpr const char* kLogTag = "Metronome";

// CORE-LOG-001: why the audio failed, for the manual tests on the phone.
// Only Oboe results are logged: there is no personal data here.
void logFailure(const char* what, oboe::Result result) {
  __android_log_print(ANDROID_LOG_ERROR, kLogTag, "%s: %s", what, oboe::convertToText(result));
}
}  // namespace

OboeEngine::~OboeEngine() {
  std::lock_guard<std::mutex> lock(mutex_);
  closeStream();
}

bool OboeEngine::openStream() {
  oboe::AudioStreamBuilder builder;
  builder.setDirection(oboe::Direction::Output)
      ->setPerformanceMode(oboe::PerformanceMode::LowLatency)
      ->setSharingMode(oboe::SharingMode::Exclusive)
      ->setFormat(oboe::AudioFormat::Float)
      ->setChannelCount(oboe::ChannelCount::Mono)
      ->setFormatConversionAllowed(true)
      ->setChannelConversionAllowed(true)
      ->setUsage(oboe::Usage::Media)
      ->setContentType(oboe::ContentType::Music)
      ->setDataCallback(this)
      ->setErrorCallback(this);
  const oboe::Result opened = builder.openStream(stream_);
  if (opened != oboe::Result::OK) {
    logFailure("openStream failed", opened);
    stream_.reset();
    return false;
  }
  scheduler_ = std::make_unique<ClickScheduler>(stream_->getSampleRate());
  disconnected_.store(false);
  return true;
}

void OboeEngine::closeStream() {
  if (stream_) {
    stream_->stop();
    stream_->close();
    stream_.reset();
  }
  scheduler_.reset();
  waiting_.clear();
}

bool OboeEngine::start(const Pattern& pattern, int32_t bars, int64_t sequence) {
  std::lock_guard<std::mutex> lock(mutex_);
  if (disconnected_.exchange(false)) {
    // Oboe already closed this stream (output lost) and no poll has seen it
    // yet: drop it and open a new one, instead of failing on a closed stream
    // and reporting a stale interruption later.
    stream_.reset();
    scheduler_.reset();
    waiting_.clear();
  }
  if (!stream_ && !openStream()) {
    return false;
  }
  waiting_.clear();
  pulsesPerMinute_ = pattern.pulsesPerMinute;
  measuring_ = false;
  stats_ = Stats{};
  ++run_;
  // On failure the stream is closed, so that a retry starts clean instead of
  // reusing a stream opened but not started, with a start already queued.
  if (!scheduler_->start(pattern, bars, run_, sequence)) {
    __android_log_print(ANDROID_LOG_ERROR, kLogTag, "scheduler refused the start");
    closeStream();
    return false;
  }
  if (stream_->getState() != oboe::StreamState::Started) {
    const oboe::Result started = stream_->requestStart();
    if (started != oboe::Result::OK) {
      logFailure("requestStart failed", started);
      closeStream();
      return false;
    }
  }
  return true;
}

bool OboeEngine::update(const Pattern& pattern, int64_t sequence) {
  std::lock_guard<std::mutex> lock(mutex_);
  if (!scheduler_) {
    return false;
  }
  return scheduler_->update(pattern, sequence);
}

void OboeEngine::stop() {
  std::lock_guard<std::mutex> lock(mutex_);
  closeStream();
}

oboe::DataCallbackResult OboeEngine::onAudioReady(oboe::AudioStream* /*stream*/,
                                                  void* audioData, int32_t numFrames) {
  // The scheduler is replaced only after the stream is stopped and closed.
  scheduler_->render(static_cast<float*>(audioData), numFrames);
  return oboe::DataCallbackResult::Continue;
}

void OboeEngine::onErrorAfterClose(oboe::AudioStream* /*stream*/, oboe::Result error) {
  logFailure("stream closed", error);
  // Oboe has already closed the stream; the poll thread reports and cleans up.
  disconnected_.store(true);
}

int64_t OboeEngine::presentationNanos(int64_t frame, int64_t nowNanos) {
  int64_t presentedFrame = 0;
  int64_t presentedNanos = 0;
  if (stream_ && stream_->getTimestamp(CLOCK_MONOTONIC, &presentedFrame, &presentedNanos)
                     == oboe::Result::OK) {
    stats_.timestamped = true;
    const double framesAhead = static_cast<double>(frame - presentedFrame);
    return presentedNanos
           + std::llround(framesAhead * kNanosPerSecond / scheduler_->sampleRate());
  }
  return nowNanos;
}

void OboeEngine::measure(const Event& event, int64_t presentedAt) {
  if (!stats_.timestamped) {
    return;
  }
  if (!measuring_) {
    measuring_ = true;
    firstPulse_ = event.pulseIndex;
    firstNanos_ = presentedAt;
    return;
  }
  const double period = kNanosPerSecond * kSecondsPerMinute / pulsesPerMinute_;
  const double expected = static_cast<double>(firstNanos_)
                          + static_cast<double>(event.pulseIndex - firstPulse_) * period;
  const double deviationMs =
      (static_cast<double>(presentedAt) - expected) / kNanosPerMillisecond;
  stats_.lastDeviationMs = deviationMs;
  stats_.maxDeviationMs = std::max(stats_.maxDeviationMs, std::fabs(deviationMs));
  stats_.elapsedSeconds = static_cast<double>(presentedAt - firstNanos_) / kNanosPerSecond;
}

std::vector<DueEvent> OboeEngine::poll(int64_t nowNanos, bool& interrupted) {
  std::lock_guard<std::mutex> lock(mutex_);
  std::vector<DueEvent> due;
  interrupted = false;
  if (disconnected_.exchange(false)) {
    interrupted = true;
    stream_.reset();  // already closed by Oboe
    scheduler_.reset();
    waiting_.clear();
    return due;
  }
  if (!scheduler_) {
    return due;
  }
  Event event;
  while (scheduler_->popEvent(event)) {
    // Left in the queue, or rendered before the audio thread took the new
    // start: a stale Ended would otherwise stop the run that replaced it.
    if (event.run != run_) {
      continue;
    }
    waiting_.emplace_back(event, presentationNanos(event.frame, nowNanos));
  }
  while (!waiting_.empty() && waiting_.front().second <= nowNanos) {
    const auto& [ready, presentedAt] = waiting_.front();
    if (ready.type == EventType::Beat) {
      ++stats_.beats;
      if (ready.pulsesPerMinute != pulsesPerMinute_) {
        // A new tempo starts on this bar line: measure from here.
        pulsesPerMinute_ = ready.pulsesPerMinute;
        measuring_ = false;
      }
      measure(ready, presentedAt);
    }
    const bool ended = ready.type == EventType::Ended;
    due.push_back(DueEvent{ready.type, ready.bar, ready.pulseInBar, ready.accent,
                           ready.pulseIndex, ready.sequence});
    waiting_.pop_front();
    if (ended) {
      // Only events of the current run reach here (see the run filter above).
      closeStream();
      break;
    }
  }
  return due;
}

bool OboeEngine::isActive() {
  std::lock_guard<std::mutex> lock(mutex_);
  return scheduler_ != nullptr;
}

Stats OboeEngine::stats() {
  std::lock_guard<std::mutex> lock(mutex_);
  Stats result = stats_;
  if (stream_) {
    const auto xruns = stream_->getXRunCount();
    result.xruns = xruns ? xruns.value() : -1;
    const auto latency = stream_->calculateLatencyMillis();
    result.outputLatencyMs = latency ? latency.value() : -1.0;
    result.sampleRate = stream_->getSampleRate();
    result.framesPerBurst = stream_->getFramesPerBurst();
    result.lowLatency = stream_->getPerformanceMode() == oboe::PerformanceMode::LowLatency;
    result.exclusive = stream_->getSharingMode() == oboe::SharingMode::Exclusive;
  }
  return result;
}

}  // namespace metronome

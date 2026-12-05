#include "ClickScheduler.h"

#include <algorithm>
#include <cmath>

namespace metronome {

namespace {

constexpr double kTwoPi = 6.283185307179586;
constexpr double kMillisecondsPerSecond = 1000.0;
constexpr double kAttackMs = 1.0;
// Decay time constant as a fraction of the click duration.
constexpr double kDecayFraction = 0.25;

constexpr double kStrongHz = 1760.0;
constexpr double kSecondaryHz = 1320.0;
constexpr double kNormalHz = 1100.0;
constexpr double kClickMs = 35.0;
constexpr float kStrongGain = 0.9F;
constexpr float kSecondaryGain = 0.7F;
constexpr float kNormalGain = 0.55F;

}  // namespace

std::vector<float> makeClick(int32_t sampleRate, double frequencyHz,
                             double durationMs, float amplitude) {
  const auto length = static_cast<size_t>(
      std::lround(sampleRate * durationMs / kMillisecondsPerSecond));
  const double attackFrames = sampleRate * kAttackMs / kMillisecondsPerSecond;
  const double decayFrames = static_cast<double>(length) * kDecayFraction;
  std::vector<float> samples(length);
  for (size_t i = 0; i < length; ++i) {
    const auto t = static_cast<double>(i);
    const double attack = std::min(1.0, t / attackFrames);
    const double decay = std::exp(-t / decayFrames);
    samples[i] = static_cast<float>(
        amplitude * attack * decay * std::sin(kTwoPi * frequencyHz * t / sampleRate));
  }
  return samples;
}

bool isPlayable(const Pattern& pattern) {
  if (!std::isfinite(pattern.pulsesPerMinute) || pattern.pulsesPerMinute <= 0.0
      || pattern.pulsesPerMinute > kMaxPulsesPerMinute) {
    return false;
  }
  if (pattern.pulsesPerBar <= 0 || pattern.pulsesPerBar > kMaxPulsesPerBar) {
    return false;
  }
  for (int32_t i = 0; i < pattern.pulsesPerBar; ++i) {
    const auto accent = static_cast<int32_t>(pattern.accents[static_cast<size_t>(i)]);
    if (accent < static_cast<int32_t>(Accent::Normal)
        || accent > static_cast<int32_t>(Accent::Strong)) {
      return false;
    }
  }
  return true;
}

ClickScheduler::ClickScheduler(int32_t sampleRate) : sampleRate_(sampleRate) {
  clicks_[static_cast<size_t>(Accent::Normal)] =
      makeClick(sampleRate, kNormalHz, kClickMs, kNormalGain);
  clicks_[static_cast<size_t>(Accent::Secondary)] =
      makeClick(sampleRate, kSecondaryHz, kClickMs, kSecondaryGain);
  clicks_[static_cast<size_t>(Accent::Strong)] =
      makeClick(sampleRate, kStrongHz, kClickMs, kStrongGain);
}

bool ClickScheduler::start(const Pattern& pattern, int32_t bars, int64_t run,
                           int64_t sequence) {
  if (!isPlayable(pattern) || bars < 0) {
    return false;
  }
  return commands_.push(Command{CommandType::Start, pattern, bars, run, sequence});
}

bool ClickScheduler::update(const Pattern& pattern, int64_t sequence) {
  if (!isPlayable(pattern)) {
    return false;
  }
  return commands_.push(Command{CommandType::Update, pattern, 0, 0, sequence});
}

bool ClickScheduler::stop() {
  return commands_.push(Command{CommandType::Stop, Pattern{}, 0, 0, 0});
}

double ClickScheduler::framesPerPulse() const {
  return sampleRate_ * kSecondsPerMinute / pattern_.pulsesPerMinute;
}

void ClickScheduler::scheduleNextPulse() {
  nextPulseFrame_ = anchorFrame_ + std::llround(
      static_cast<double>(pulseIndex_ - anchorPulse_) * framesPerPulse());
}

void ClickScheduler::applyCommands() {
  Command command;
  while (commands_.pop(command)) {
    switch (command.type) {
      case CommandType::Start:
        pattern_ = command.pattern;
        barsLimit_ = command.bars;
        run_ = command.run;
        sequence_ = command.sequence;
        hasPending_ = false;
        anchorFrame_ = frame_;
        anchorPulse_ = 0;
        pulseIndex_ = 0;
        bar_ = 0;
        pulseInBar_ = 0;
        nextPulseFrame_ = frame_;
        running_ = true;
        break;
      case CommandType::Update:
        if (running_) {
          pending_ = command.pattern;
          pendingSequence_ = command.sequence;
          hasPending_ = true;
        }
        break;
      case CommandType::Stop:
        running_ = false;
        hasPending_ = false;
        break;
    }
  }
}

void ClickScheduler::triggerPulse() {
  if (pulseInBar_ == 0 && hasPending_) {
    // A new tempo or metre starts on a bar line, anchored here.
    pattern_ = pending_;
    sequence_ = pendingSequence_;
    hasPending_ = false;
    anchorFrame_ = frame_;
    anchorPulse_ = pulseIndex_;
  }
  if (barsLimit_ > 0 && bar_ >= barsLimit_) {
    running_ = false;
    events_.push(Event{EventType::Ended, frame_, pulseIndex_, bar_, 0, Accent::Normal,
                       pattern_.pulsesPerMinute, run_, sequence_});
    return;
  }

  const Accent accent = pattern_.accents[static_cast<size_t>(pulseInBar_)];
  voice_ = &clicks_[static_cast<size_t>(accent)];
  voicePosition_ = 0;
  events_.push(Event{EventType::Beat, frame_, pulseIndex_, bar_, pulseInBar_, accent,
                     pattern_.pulsesPerMinute, run_, sequence_});

  ++pulseInBar_;
  if (pulseInBar_ >= pattern_.pulsesPerBar) {
    pulseInBar_ = 0;
    ++bar_;
  }
  ++pulseIndex_;
  scheduleNextPulse();
}

void ClickScheduler::render(float* out, int32_t numFrames) {
  applyCommands();
  for (int32_t i = 0; i < numFrames; ++i) {
    // `>=`, not `==`: a pulse due in the past still sounds instead of
    // silencing the click for good.
    if (running_ && frame_ >= nextPulseFrame_) {
      triggerPulse();
    }
    float sample = 0.0F;
    if (voice_ != nullptr) {
      sample = (*voice_)[voicePosition_];
      ++voicePosition_;
      if (voicePosition_ >= voice_->size()) {
        voice_ = nullptr;
      }
    }
    out[i] = sample;
    ++frame_;
  }
  framesRendered_.store(frame_, std::memory_order_release);
}

}  // namespace metronome

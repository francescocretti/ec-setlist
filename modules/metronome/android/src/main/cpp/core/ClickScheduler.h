// Sample-accurate click scheduler, independent of Android so that it can be
// tested on the development machine (see modules/metronome/native-tests).
//
// Drift-free by construction: pulse n of the current tempo starts at frame
// anchorFrame + round((n - anchorPulse) * framesPerPulse). Intervals are never
// summed, so rounding errors never accumulate, however long the click runs.
#pragma once

#include <array>
#include <atomic>
#include <cstddef>
#include <cstdint>
#include <vector>

namespace metronome {

enum class Accent : int32_t { Normal = 0, Secondary = 1, Strong = 2 };

constexpr int32_t kMaxPulsesPerBar = 32;
constexpr double kSecondsPerMinute = 60.0;
// The fastest pattern JavaScript can build: 300 BPM on the dotted quarter with
// every eighth, 3 x 300. Keep in step with MAX_PULSES_PER_MINUTE in
// src/features/metronomo/metronomo.constants.ts.
constexpr double kMaxPulsesPerMinute = 900.0;

// A plain value, copied through the lock-free command queue.
struct Pattern {
  double pulsesPerMinute = 0.0;
  int32_t pulsesPerBar = 0;
  std::array<Accent, kMaxPulsesPerBar> accents{};
};

// True for a pattern the scheduler can play: a finite tempo in
// (0, kMaxPulsesPerMinute], 1 to kMaxPulsesPerBar pulses, known accents.
bool isPlayable(const Pattern& pattern);

enum class EventType : int32_t { Beat = 0, Ended = 1 };

struct Event {
  EventType type = EventType::Beat;
  int64_t frame = 0;       // frame index since the stream started
  int64_t pulseIndex = 0;  // pulse index since the last start
  int32_t bar = 0;         // bar index since the last start
  int32_t pulseInBar = 0;
  Accent accent = Accent::Normal;
  double pulsesPerMinute = 0.0;  // tempo the pulse was scheduled with
  int64_t run = 0;               // the start that produced it
  int64_t sequence = 0;          // the start or update whose pattern it plays
};

// Single-producer, single-consumer ring buffer, safe for the audio thread.
template <typename T, size_t Capacity>
class SpscRing {
 public:
  bool push(const T& value) {
    const size_t head = head_.load(std::memory_order_relaxed);
    const size_t next = (head + 1) % Capacity;
    if (next == tail_.load(std::memory_order_acquire)) {
      return false;
    }
    items_[head] = value;
    head_.store(next, std::memory_order_release);
    return true;
  }

  bool pop(T& value) {
    const size_t tail = tail_.load(std::memory_order_relaxed);
    if (tail == head_.load(std::memory_order_acquire)) {
      return false;
    }
    value = items_[tail];
    tail_.store((tail + 1) % Capacity, std::memory_order_release);
    return true;
  }

 private:
  std::array<T, Capacity> items_{};
  std::atomic<size_t> head_{0};
  std::atomic<size_t> tail_{0};
};

enum class CommandType : int32_t { Start = 0, Update = 1, Stop = 2 };

struct Command {
  CommandType type = CommandType::Stop;
  Pattern pattern{};
  int32_t bars = 0;  // 0 = continuous
  int64_t run = 0;   // Start only: stamped on every event of this run
  int64_t sequence = 0;  // Start and Update: identifies the pattern
};

// Synthesised click: a decaying sine with a short attack ramp.
std::vector<float> makeClick(int32_t sampleRate, double frequencyHz,
                             double durationMs, float amplitude);

class ClickScheduler {
 public:
  static constexpr size_t kCommandCapacity = 16;
  static constexpr size_t kEventCapacity = 512;

  explicit ClickScheduler(int32_t sampleRate);

  // Control thread. Each returns false if the command queue is full or the
  // pattern is not playable.
  // `run` identifies this start: its events carry it, so that the consumer
  // can drop events left over from an earlier run. `sequence` identifies the
  // pattern: each beat carries the sequence of the pattern it plays, so the
  // user interface can draw the bar that is sounding, not the one requested.
  bool start(const Pattern& pattern, int32_t bars, int64_t run, int64_t sequence);
  bool update(const Pattern& pattern, int64_t sequence);
  bool stop();

  // Audio thread: writes numFrames mono samples to out.
  void render(float* out, int32_t numFrames);

  // Consumer thread: events in the order they were scheduled.
  bool popEvent(Event& event) { return events_.pop(event); }

  int32_t sampleRate() const { return sampleRate_; }
  int64_t framesRendered() const {
    return framesRendered_.load(std::memory_order_acquire);
  }

 private:
  void applyCommands();
  void triggerPulse();
  void scheduleNextPulse();
  double framesPerPulse() const;

  const int32_t sampleRate_;
  std::array<std::vector<float>, 3> clicks_;

  SpscRing<Command, kCommandCapacity> commands_;
  SpscRing<Event, kEventCapacity> events_;

  // Audio-thread state.
  int64_t frame_ = 0;
  bool running_ = false;
  Pattern pattern_{};
  Pattern pending_{};
  int64_t sequence_ = 0;
  int64_t pendingSequence_ = 0;
  bool hasPending_ = false;
  int32_t barsLimit_ = 0;
  int64_t run_ = 0;
  int64_t anchorFrame_ = 0;
  int64_t anchorPulse_ = 0;
  int64_t pulseIndex_ = 0;
  int64_t nextPulseFrame_ = 0;
  int32_t bar_ = 0;
  int32_t pulseInBar_ = 0;
  const std::vector<float>* voice_ = nullptr;
  size_t voicePosition_ = 0;

  std::atomic<int64_t> framesRendered_{0};
};

}  // namespace metronome

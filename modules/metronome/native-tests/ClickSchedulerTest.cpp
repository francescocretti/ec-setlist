// Host tests of the click scheduler, run by `corepack yarn test:native`.
// They check the timing rules of RNF-02 on the development machine, without
// a phone: every pulse on its exact frame, no drift, bar-aligned changes.
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <functional>
#include <random>
#include <string>
#include <vector>

#include "../android/src/main/cpp/core/ClickScheduler.h"

using metronome::Accent;
using metronome::ClickScheduler;
using metronome::Event;
using metronome::EventType;
using metronome::Pattern;

namespace {

constexpr int32_t kSampleRate = 48000;
constexpr int32_t kBurst = 192;
int failures = 0;

void check(bool condition, const std::string& message) {
  if (!condition) {
    ++failures;
    std::fprintf(stderr, "  FAIL: %s\n", message.c_str());
  }
}

Pattern makePattern(double pulsesPerMinute, std::vector<Accent> accents) {
  Pattern pattern;
  pattern.pulsesPerMinute = pulsesPerMinute;
  pattern.pulsesPerBar = static_cast<int32_t>(accents.size());
  for (size_t i = 0; i < accents.size(); ++i) {
    pattern.accents[i] = accents[i];
  }
  return pattern;
}

Pattern fourFour(double bpm) {
  return makePattern(bpm, {Accent::Strong, Accent::Normal, Accent::Normal, Accent::Normal});
}

// Renders `frames` frames in callbacks of `chunk(i)` frames, collecting events.
std::vector<Event> run(ClickScheduler& scheduler, int64_t frames,
                       const std::function<int32_t(int)>& chunk,
                       const std::function<void(int64_t)>& beforeChunk = nullptr) {
  std::vector<Event> events;
  std::vector<float> buffer;
  int64_t done = 0;
  int index = 0;
  while (done < frames) {
    if (beforeChunk) {
      beforeChunk(done);
    }
    const auto size = static_cast<int32_t>(std::min<int64_t>(chunk(index++), frames - done));
    buffer.resize(static_cast<size_t>(size));
    scheduler.render(buffer.data(), size);
    done += size;
    Event event;
    while (scheduler.popEvent(event)) {
      events.push_back(event);
    }
  }
  return events;
}

int64_t expectedFrame(int64_t pulse, double pulsesPerMinute) {
  return std::llround(static_cast<double>(pulse) * kSampleRate * 60.0 / pulsesPerMinute);
}

void testExactIntervalsAt120() {
  std::puts("120 BPM: one click every 24000 frames");
  ClickScheduler scheduler(kSampleRate);
  scheduler.start(fourFour(120), 0, 1, 1);
  const auto events = run(scheduler, kSampleRate * 10, [](int) { return kBurst; });
  check(events.size() == 20, "20 beats in 10 s, got " + std::to_string(events.size()));
  for (size_t i = 0; i < events.size(); ++i) {
    check(events[i].frame == static_cast<int64_t>(i) * 24000,
          "beat " + std::to_string(i) + " at frame " + std::to_string(events[i].frame));
  }
}

void testNoDriftOverTenMinutes() {
  std::puts("No drift: 10 minutes at 60, 133, 200 BPM with irregular callbacks");
  for (const double bpm : {60.0, 133.0, 200.0}) {
    ClickScheduler scheduler(kSampleRate);
    scheduler.start(fourFour(bpm), 0, 1, 1);
    std::mt19937 random(static_cast<uint32_t>(bpm));
    std::uniform_int_distribution<int32_t> sizes(1, 960);
    const auto events = run(scheduler, int64_t{kSampleRate} * 600,
                            [&](int) { return sizes(random); });
    const auto expectedBeats = static_cast<size_t>(std::floor(bpm * 10.0)) + 1;
    check(events.size() == expectedBeats || events.size() == expectedBeats - 1,
          "beat count at " + std::to_string(bpm) + ": " + std::to_string(events.size()));
    int64_t worst = 0;
    for (const auto& event : events) {
      worst = std::max(worst, std::llabs(event.frame - expectedFrame(event.pulseIndex, bpm)));
    }
    check(worst == 0, "max error at " + std::to_string(bpm) + " BPM: "
                          + std::to_string(worst) + " frames");
  }
}

void testAccentsFollowThePattern() {
  std::puts("Accents: 6/8 strong on 1, secondary on 4");
  ClickScheduler scheduler(kSampleRate);
  scheduler.start(makePattern(240, {Accent::Strong, Accent::Normal, Accent::Normal,
                                    Accent::Secondary, Accent::Normal, Accent::Normal}), 0, 1, 1);
  const auto events = run(scheduler, kSampleRate * 3, [](int) { return kBurst; });
  const Accent expected[] = {Accent::Strong, Accent::Normal, Accent::Normal,
                             Accent::Secondary, Accent::Normal, Accent::Normal};
  check(events.size() == 12, "12 pulses in 3 s at 240 ppm");
  for (size_t i = 0; i < events.size(); ++i) {
    check(events[i].accent == expected[i % 6], "accent of pulse " + std::to_string(i));
    check(events[i].pulseInBar == static_cast<int32_t>(i % 6), "pulse in bar " + std::to_string(i));
    check(events[i].bar == static_cast<int32_t>(i / 6), "bar of pulse " + std::to_string(i));
  }
}

void testCountInPlaysTwoBarsThenEnds() {
  std::puts("Count-in: exactly 2 bars, then Ended at the end of bar 2");
  ClickScheduler scheduler(kSampleRate);
  scheduler.start(fourFour(120), 2, 1, 1);
  const auto events = run(scheduler, kSampleRate * 10, [](int) { return kBurst; });
  int beats = 0;
  int ended = 0;
  int64_t endedFrame = -1;
  for (const auto& event : events) {
    if (event.type == EventType::Beat) {
      ++beats;
    } else {
      ++ended;
      endedFrame = event.frame;
    }
  }
  check(beats == 8, "8 beats, got " + std::to_string(beats));
  check(ended == 1, "one Ended event, got " + std::to_string(ended));
  check(endedFrame == 8 * 24000, "Ended at frame 192000, got " + std::to_string(endedFrame));
}

void testUpdateAppliesOnTheNextBarLine() {
  std::puts("Tempo change: applied on the next bar line, then drift-free");
  ClickScheduler scheduler(kSampleRate);
  scheduler.start(fourFour(120), 0, 1, 1);
  bool sent = false;
  // Change 120 -> 90 during beat 2 of bar 1 (frame 30000).
  const auto events = run(scheduler, kSampleRate * 20, [](int) { return kBurst; },
                          [&](int64_t done) {
                            if (!sent && done >= 30000) {
                              scheduler.update(fourFour(90), 2);
                              sent = true;
                            }
                          });
  // Bar 1 (pulses 0-3) at 120: frames 0, 24000, 48000, 72000. Bar 2 starts at 96000.
  check(events.size() > 8, "enough events");
  check(events[3].frame == 72000, "last beat of bar 1 still at 120 BPM");
  check(events[4].frame == 96000, "bar 2 starts on time");
  check(events[5].frame == 96000 + 32000, "bar 2 beat 2 at 90 BPM");
  for (size_t i = 4; i < events.size(); ++i) {
    check(events[i].frame == 96000 + static_cast<int64_t>(i - 4) * 32000,
          "beat " + std::to_string(i) + " on the 90 BPM grid");
  }  check(events[3].sequence == 1, "bar 1 still plays the pattern of the start");
  check(events[4].sequence == 2, "from bar 2 the beats carry the update's sequence");
}

void testStopSilencesNewPulses() {
  std::puts("Stop: no pulse after the stop");
  ClickScheduler scheduler(kSampleRate);
  scheduler.start(fourFour(120), 0, 1, 1);
  bool stopped = false;
  const auto events = run(scheduler, kSampleRate * 5, [](int) { return kBurst; },
                          [&](int64_t done) {
                            if (!stopped && done >= 50000) {
                              scheduler.stop();
                              stopped = true;
                            }
                          });
  check(events.size() == 3, "3 beats before the stop, got " + std::to_string(events.size()));
}

void testEventsCarryTheirRun() {
  std::puts("Runs: every event names the start that produced it");
  ClickScheduler scheduler(kSampleRate);
  scheduler.start(fourFour(120), 2, 1, 1);
  // The count-in of run 1 ends inside this render: its Ended stays queued.
  std::vector<float> buffer(static_cast<size_t>(kSampleRate * 5));
  scheduler.render(buffer.data(), kSampleRate * 5);
  scheduler.start(fourFour(120), 0, 2, 2);
  const auto events = run(scheduler, kSampleRate, [](int) { return kBurst; });
  bool sawOldEnded = false;
  bool newRunBeats = false;
  for (const auto& event : events) {
    if (event.run == 1 && event.type == EventType::Ended) {
      sawOldEnded = true;
    }
    if (event.run == 2 && event.type == EventType::Beat) {
      newRunBeats = true;
    }
    check(event.run == 1 || event.run == 2, "events carry a known run");
  }
  check(sawOldEnded, "the Ended of run 1 is still in the queue, stamped run 1");
  check(newRunBeats, "the beats after the restart are stamped run 2");
  bool ordered = true;
  int64_t lastRun = 0;
  for (const auto& event : events) {
    ordered = ordered && event.run >= lastRun;
    lastRun = event.run;
  }
  check(ordered, "no event of run 1 after the first event of run 2");
}

void testRejectsUnplayablePatterns() {
  std::puts("Contract: only finite tempos up to 900 pulses per minute");
  check(metronome::isPlayable(fourFour(900.0)), "900 pulses per minute is playable");
  check(!metronome::isPlayable(fourFour(900.5)), "above 900 is refused");
  check(!metronome::isPlayable(fourFour(0.0)), "zero is refused");
  check(!metronome::isPlayable(fourFour(-60.0)), "a negative tempo is refused");
  check(!metronome::isPlayable(fourFour(std::nan(""))), "NaN is refused");
  check(!metronome::isPlayable(fourFour(INFINITY)), "infinity is refused");
  check(!metronome::isPlayable(makePattern(120.0, {})), "an empty bar is refused");
  Pattern badAccent = fourFour(120.0);
  badAccent.accents[1] = static_cast<Accent>(7);
  check(!metronome::isPlayable(badAccent), "an unknown accent is refused");
  ClickScheduler scheduler(kSampleRate);
  check(!scheduler.start(fourFour(std::nan("")), 0, 1, 1), "start refuses NaN");
  check(!scheduler.start(fourFour(120.0), -1, 1, 1), "start refuses negative bars");
  check(scheduler.start(fourFour(120.0), 0, 1, 1), "start accepts a valid pattern");
  check(!scheduler.update(fourFour(1e6), 2), "update refuses an absurd tempo");
}

void testClickIsShortAndBounded() {
  std::puts("Click sound: 35 ms, within [-1, 1], starts silent");
  const auto click = metronome::makeClick(kSampleRate, 1760.0, 35.0, 0.9F);
  check(click.size() == 1680, "35 ms at 48 kHz is 1680 frames");
  check(click.front() == 0.0F, "no pop at the start");
  bool bounded = true;
  for (const float sample : click) {
    bounded = bounded && sample <= 1.0F && sample >= -1.0F;
  }
  check(bounded, "samples within [-1, 1]");
}

}  // namespace

int main() {
  testExactIntervalsAt120();
  testNoDriftOverTenMinutes();
  testAccentsFollowThePattern();
  testCountInPlaysTwoBarsThenEnds();
  testUpdateAppliesOnTheNextBarLine();
  testStopSilencesNewPulses();
  testEventsCarryTheirRun();
  testRejectsUnplayablePatterns();
  testClickIsShortAndBounded();
  if (failures > 0) {
    std::fprintf(stderr, "%d check(s) failed\n", failures);
    return EXIT_FAILURE;
  }
  std::puts("All native tests passed");
  return EXIT_SUCCESS;
}

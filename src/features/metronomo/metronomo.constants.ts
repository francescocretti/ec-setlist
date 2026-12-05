/** BPM range accepted for a song (docs/04-requisiti.md, data model). */
export const MIN_BPM = 30
export const MAX_BPM = 300

/** Bars played by the count-in ("Attacco"), RF-31. */
export const COUNT_IN_BARS = 2

/** Bars value that tells the engine to play until stopped, RF-32. */
export const CONTINUOUS_BARS = 0

/** Upper bound of pulses per bar, shared with the native engine. */
export const MAX_PULSES_PER_BAR = 32

/** Note lengths, in eighth notes. */
export const EIGHTHS_PER_QUARTER = 2
export const EIGHTHS_PER_DOTTED_QUARTER = 3
/**
 * The fastest pattern: MAX_BPM on the dotted quarter, every eighth clicked.
 * The native engine refuses anything faster (kMaxPulsesPerMinute in
 * modules/metronome/android/src/main/cpp/core/ClickScheduler.h).
 */
export const MAX_PULSES_PER_MINUTE = MAX_BPM * EIGHTHS_PER_DOTTED_QUARTER
export const EIGHTHS_PER_WHOLE = 8

/** Eighths grouped in compound metres (6/8, 9/8, 12/8) and in odd ones. */
export const COMPOUND_GROUP = 3
export const SIMPLE_GROUP = 2

const HALF_NOTE = 2
const QUARTER_NOTE = 4
const EIGHTH_NOTE = 8

export const SUPPORTED_DENOMINATORS = [HALF_NOTE, QUARTER_NOTE, EIGHTH_NOTE] as const

/** A11Y-VISUAL-001: the accent shows in the size too, not only the colour. */
export const DOT_SIZE = 20
export const DOT_SIZE_SECONDARY = 28
export const DOT_SIZE_STRONG = 36

/** Metres offered for a song, as written by musicians. */
export const METRE_LABELS = ['2/4', '3/4', '4/4', '5/4', '2/2', '6/8', '9/8', '12/8', '7/8', '5/8'] as const

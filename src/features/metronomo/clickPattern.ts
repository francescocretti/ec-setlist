import {
  COMPOUND_GROUP,
  CONTINUOUS_BARS,
  COUNT_IN_BARS,
  EIGHTHS_PER_DOTTED_QUARTER,
  EIGHTHS_PER_QUARTER,
  EIGHTHS_PER_WHOLE,
  MAX_BPM,
  MAX_PULSES_PER_BAR,
  MIN_BPM,
  SIMPLE_GROUP,
  SUPPORTED_DENOMINATORS,
} from './metronomo.constants'
import type {
  AccentLevel,
  ClickMode,
  ClickPattern,
  EighthMetreOptions,
  Metre,
} from './metronomo.types'

const NORMAL: AccentLevel = 0
const SECONDARY: AccentLevel = 1
const STRONG: AccentLevel = 2

/** Starting choice for metres in eighths, to be confirmed by ear (decision 2026-12-05). */
export const DEFAULT_EIGHTH_OPTIONS: EighthMetreOptions = {
  reference: 'semiminima',
  subdivision: 'crome',
}

const assertBpm = (bpm: number): void => {
  if (!Number.isInteger(bpm) || bpm < MIN_BPM || bpm > MAX_BPM) {
    throw new RangeError(
      `BPM must be an integer from ${String(MIN_BPM)} to ${String(MAX_BPM)}, got ${String(bpm)}`,
    )
  }
}

const assertMetre = ({ numerator, denominator }: Metre): void => {
  if (!Number.isInteger(numerator) || numerator < 1 || numerator > MAX_PULSES_PER_BAR) {
    throw new RangeError(
      `Metre numerator must be from 1 to ${String(MAX_PULSES_PER_BAR)}, got ${String(numerator)}`,
    )
  }
  if (!(SUPPORTED_DENOMINATORS as readonly number[]).includes(denominator)) {
    throw new RangeError(`Unsupported metre denominator ${String(denominator)}`)
  }
}

/** 6/8, 9/8, 12/8: eighths in groups of three. */
export const isCompound = ({ numerator, denominator }: Metre): boolean =>
  denominator === EIGHTHS_PER_WHOLE
  && numerator > COMPOUND_GROUP
  && numerator % COMPOUND_GROUP === 0

/** Strong first pulse, secondary on the start of every other group. */
const accentGroups = (groups: number[]): AccentLevel[] =>
  groups.flatMap((size, index) =>
    Array.from({ length: size }, (_, position): AccentLevel => {
      if (position > 0) {
        return NORMAL
      }
      return index === 0 ? STRONG : SECONDARY
    }))

/** Odd metres in eighths group by two and end with a three: 7/8 = 2+2+3. */
const oddEighthGroups = (numerator: number): number[] => {
  if (numerator <= COMPOUND_GROUP) {
    return [numerator]
  }
  const twos = numerator % SIMPLE_GROUP === 0
    ? numerator / SIMPLE_GROUP
    : (numerator - COMPOUND_GROUP) / SIMPLE_GROUP
  const groups = Array.from({ length: twos }, () => SIMPLE_GROUP)
  return numerator % SIMPLE_GROUP === 0 ? groups : [...groups, COMPOUND_GROUP]
}

const referenceEighths = (options: EighthMetreOptions): number =>
  options.reference === 'semiminima' ? EIGHTHS_PER_QUARTER : EIGHTHS_PER_DOTTED_QUARTER

const simplePattern = (bpm: number, metre: Metre): ClickPattern => {
  // The BPM refers to the quarter note; one pulse per beat of the metre.
  const quartersPerPulse = EIGHTHS_PER_WHOLE / metre.denominator / EIGHTHS_PER_QUARTER
  return {
    pulsesPerMinute: bpm / quartersPerPulse,
    accents: Array.from({ length: metre.numerator }, (_, index) => (index === 0 ? STRONG : NORMAL)),
  }
}

const eighthPattern = (bpm: number, metre: Metre, options: EighthMetreOptions): ClickPattern => {
  const eighthsPerMinute = bpm * referenceEighths(options)
  if (isCompound(metre) && options.subdivision === 'principali') {
    const beats = metre.numerator / COMPOUND_GROUP
    return {
      pulsesPerMinute: eighthsPerMinute / COMPOUND_GROUP,
      accents: Array.from({ length: beats }, (_, index) => (index === 0 ? STRONG : NORMAL)),
    }
  }
  const groups = isCompound(metre)
    ? Array.from({ length: metre.numerator / COMPOUND_GROUP }, () => COMPOUND_GROUP)
    : oddEighthGroups(metre.numerator)
  return { pulsesPerMinute: eighthsPerMinute, accents: accentGroups(groups) }
}

/**
 * The click a song plays (RF-31 to RF-33): BPM on the quarter note, one
 * strong pulse per bar; metres in eighths follow `options`.
 */
export const buildClickPattern = (
  bpm: number,
  metre: Metre,
  options: EighthMetreOptions = DEFAULT_EIGHTH_OPTIONS,
): ClickPattern => {
  assertBpm(bpm)
  assertMetre(metre)
  return metre.denominator === EIGHTHS_PER_WHOLE
    ? eighthPattern(bpm, metre, options)
    : simplePattern(bpm, metre)
}

/** Bars the engine plays for a mode: 2 for the count-in, 0 for continuous. */
export const barsForMode = (mode: ClickMode): number =>
  mode === 'attacco' ? COUNT_IN_BARS : CONTINUOUS_BARS

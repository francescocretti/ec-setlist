import { MAX_BPM, MIN_BPM } from '../metronomo/metronomo.constants'
import {
  MILLISECONDS_PER_MINUTE,
  TAP_MAX_TAPS,
  TAP_MIN_TAPS,
  TAP_RESET_MS,
} from './brani.constants'

/**
 * RF-04: adds a tap (milliseconds, monotonic) to the recent ones. A pause
 * longer than TAP_RESET_MS starts again; only the last TAP_MAX_TAPS count.
 */
export const addTap = (taps: readonly number[], now: number): number[] => {
  const last = taps.at(-1)
  if (last === undefined || now - last > TAP_RESET_MS || now <= last) {
    return [now]
  }
  return [...taps, now].slice(-TAP_MAX_TAPS)
}

/** The BPM of the taps, from their mean interval; null below TAP_MIN_TAPS. */
export const bpmFromTaps = (taps: readonly number[]): number | null => {
  const first = taps.at(0)
  const last = taps.at(-1)
  if (taps.length < TAP_MIN_TAPS || first === undefined || last === undefined) {
    return null
  }
  const meanInterval = (last - first) / (taps.length - 1)
  const bpm = Math.round(MILLISECONDS_PER_MINUTE / meanInterval)
  return Math.min(MAX_BPM, Math.max(MIN_BPM, bpm))
}

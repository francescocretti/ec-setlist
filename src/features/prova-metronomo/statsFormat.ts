import type { MetronomeStats } from '../metronomo/metronomePort'
import {
  DECIMALS_MS,
  DECIMALS_PPM,
  MILLISECONDS_PER_SECOND,
  PARTS_PER_MILLION,
  SECONDS_PER_MINUTE,
} from './prova-metronomo.constants'

export type StatsRow = { label: string, value: string }

const SECONDS_DIGITS = 2

const decimals = (value: number, digits: number): string => value.toFixed(digits).replace('.', ',')

const duration = (seconds: number): string => {
  const whole = Math.floor(seconds)
  const minutes = Math.floor(whole / SECONDS_PER_MINUTE)
  const rest = String(whole % SECONDS_PER_MINUTE).padStart(SECONDS_DIGITS, '0')
  return `${String(minutes)}:${rest}`
}

/**
 * Clock difference between the audio output and the phone clock, in parts
 * per million: a constant tolerance of the audio crystal, not a timing error.
 */
export const clockOffsetPpm = (
  { lastDeviationMs, elapsedSeconds }: MetronomeStats,
): number | null =>
  elapsedSeconds > 0
    ? lastDeviationMs / (elapsedSeconds * MILLISECONDS_PER_SECOND) * PARTS_PER_MILLION
    : null

/** The measurements of the test screen, in Italian, ready to show. */
export const formatStats = (stats: MetronomeStats): StatsRow[] => {
  const ppm = clockOffsetPpm(stats)
  const unknown = 'n/d'
  return [
    { label: 'Battiti sentiti', value: String(stats.beats) },
    { label: 'Tempo misurato', value: duration(stats.elapsedSeconds) },
    {
      label: 'Scarto dell\'ultimo battito',
      value: stats.timestamped ? `${decimals(stats.lastDeviationMs, DECIMALS_MS)} ms` : unknown,
    },
    {
      label: 'Scarto massimo',
      value: stats.timestamped ? `${decimals(stats.maxDeviationMs, DECIMALS_MS)} ms` : unknown,
    },
    { label: 'Differenza di orologio', value: ppm === null ? unknown : `${decimals(ppm, DECIMALS_PPM)} ppm` },
    {
      label: 'Interruzioni audio (xrun)',
      value: stats.xruns < 0 ? unknown : String(stats.xruns),
    },
    {
      label: 'Latenza di uscita',
      value: stats.outputLatencyMs < 0 ? unknown : `${decimals(stats.outputLatencyMs, 0)} ms`,
    },
    { label: 'Frequenza', value: stats.sampleRate > 0 ? `${String(stats.sampleRate)} Hz` : unknown },
    {
      label: 'Flusso audio',
      value: [
        stats.lowLatency ? 'bassa latenza' : 'normale',
        stats.exclusive ? 'esclusivo' : 'condiviso',
        `burst ${String(stats.framesPerBurst)}`,
      ].join(', '),
    },
  ]
}

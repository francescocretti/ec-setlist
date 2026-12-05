import type { ClickPattern } from './metronomo.types'

export type BeatEvent = {
  bar: number
  pulseInBar: number
  accent: ClickPattern['accents'][number]
  /**
   * The pattern this beat plays. After an update it differs from the one
   * requested until the next bar line (RF-06): draw the bar from this one.
   */
  pattern: ClickPattern
}

export type MetronomeStats = {
  beats: number
  lastDeviationMs: number
  maxDeviationMs: number
  elapsedSeconds: number
  xruns: number
  outputLatencyMs: number
  sampleRate: number
  framesPerBurst: number
  lowLatency: boolean
  exclusive: boolean
  timestamped: boolean
}

export type MetronomeListener = {
  onBeat: (event: BeatEvent) => void
  /** The count-in finished its bars. */
  onEnded: () => void
  /** The audio output was lost, for example headphones unplugged (RF-3B). */
  onInterrupted: () => void
  /** The engine failed while playing and stopped the click. */
  onError: () => void
}

/** STRUCT-PORT-001: the click engine as the features see it. */
export type MetronomePort = {
  /** `bars` 0 plays until stopped. Returns false if audio could not start. */
  start: (pattern: ClickPattern, bars: number) => boolean
  /**
   * Applies a new pattern from the next bar line, without stopping.
   * Returns false if the engine refused it: the old pattern keeps playing.
   */
  update: (pattern: ClickPattern) => boolean
  stop: () => void
  getStats: () => MetronomeStats
  subscribe: (listener: MetronomeListener) => () => void
}

/** Accent level of a pulse: 0 normal, 1 secondary, 2 strong. */
export type NativeAccent = 0 | 1 | 2

type MetronomeBeatEvent = {
  bar: number
  pulseInBar: number
  accent: NativeAccent
  pulseIndex: number
  /** The start or update whose pattern this beat plays. */
  sequence: number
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

export type MetronomeEvents = {
  onBeat: (event: MetronomeBeatEvent) => void
  /** `sequence`: the pattern that was playing when the count-in ended. */
  onEnded: (event: { sequence: number }) => void
  onInterrupted: () => void
  /** The engine failed while playing and stopped the click. */
  onError: () => void
}

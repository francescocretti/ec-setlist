import type { MetronomeStats } from '../metronomo/metronomePort'
import { clockOffsetPpm, formatStats } from './statsFormat'

const base: MetronomeStats = {
  beats: 1200,
  lastDeviationMs: 6,
  maxDeviationMs: 6.25,
  elapsedSeconds: 600,
  xruns: 0,
  outputLatencyMs: 11.6,
  sampleRate: 48000,
  framesPerBurst: 96,
  lowLatency: true,
  exclusive: false,
  timestamped: true,
}

describe('statsFormat', () => {
  it('expresses the clock difference in parts per million', () => {
    expect(clockOffsetPpm(base)).toBeCloseTo(10)
    expect(clockOffsetPpm({ ...base, elapsedSeconds: 0 })).toBeNull()
  })

  it('formats the measurements in Italian', () => {
    const rows = Object.fromEntries(formatStats(base).map(({ label, value }) => [label, value]))
    expect(rows['Tempo misurato']).toBe('10:00')
    expect(rows['Scarto massimo']).toBe('6,25 ms')
    expect(rows['Differenza di orologio']).toBe('10,0 ppm')
    expect(rows['Flusso audio']).toBe('bassa latenza, condiviso, burst 96')
  })

  it('marks what the phone could not measure', () => {
    const rows = Object.fromEntries(
      formatStats({ ...base, timestamped: false, xruns: -1, outputLatencyMs: -1 })
        .map(({ label, value }) => [label, value]),
    )
    expect(rows['Scarto massimo']).toBe('n/d')
    expect(rows['Interruzioni audio (xrun)']).toBe('n/d')
    expect(rows['Latenza di uscita']).toBe('n/d')
  })
})

import { useCallback, useEffect, useRef, useState } from 'react'

import type { BeatEvent, MetronomePort } from '../metronomo/metronomePort'
import type { ClickPattern } from '../metronomo/metronomo.types'

/**
 * `failed`: the audio did not start. `rejected`: a change while playing was
 * refused, so the click was stopped rather than left on the old tempo.
 * `error`: the engine failed while playing and stopped the click.
 */
type ClickSessionStatus = 'idle' | 'playing' | 'interrupted' | 'failed' | 'rejected' | 'error'

export type ClickSession = {
  status: ClickSessionStatus
  /** Counts status changes: tells two equal failures in a row apart. */
  change: number
  beat: BeatEvent | null
  play: (pattern: ClickPattern, bars: number) => void
  stop: () => void
}

/** Runs the click on a port and follows its events (RF-30, RF-3B). */
export const useClickSession = (port: MetronomePort, pattern: ClickPattern): ClickSession => {
  const [status, setStatus] = useState<ClickSessionStatus>('idle')
  const [beat, setBeat] = useState<BeatEvent | null>(null)
  const [change, setChange] = useState(0)
  const sentPattern = useRef<ClickPattern | null>(null)
  // Beats reach JavaScript asynchronously: one sent just before a stop can
  // arrive after it. Only a playing session shows beats; the ref changes with
  // the status, before React re-renders.
  const playing = useRef(false)

  const settle = useCallback((next: ClickSessionStatus) => {
    playing.current = next === 'playing'
    setStatus(next)
    setChange((count) => count + 1)
    if (next !== 'playing') {
      setBeat(null)
    }
  }, [])

  useEffect(() => port.subscribe({
    onBeat: (event) => {
      if (playing.current) {
        setBeat(event)
      }
    },
    onEnded: () => {
      settle('idle')
    },
    onInterrupted: () => {
      settle('interrupted')
    },
    onError: () => {
      settle('error')
    },
  }), [port, settle])

  useEffect(() => () => {
    port.stop()
  }, [port])

  // RF-06: a change while playing applies from the next bar line.
  useEffect(() => {
    if (status !== 'playing' || sentPattern.current === pattern) {
      return
    }
    sentPattern.current = pattern
    if (!port.update(pattern)) {
      port.stop()
      settle('rejected')
    }
  }, [port, pattern, status, settle])

  const play = useCallback((next: ClickPattern, bars: number) => {
    setBeat(null)
    sentPattern.current = next
    settle(port.start(next, bars) ? 'playing' : 'failed')
  }, [port, settle])

  const stop = useCallback(() => {
    port.stop()
    settle('idle')
  }, [port, settle])

  return { status, change, beat, play, stop }
}

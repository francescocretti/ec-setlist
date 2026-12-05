import { useCallback, useEffect, useRef, useState } from 'react'

import type { BeatEvent, MetronomePort } from '../metronomo/metronomePort'
import type { ClickPattern } from '../metronomo/metronomo.types'

type ClickSessionStatus = 'idle' | 'playing' | 'interrupted' | 'failed'

export type ClickSession = {
  status: ClickSessionStatus
  beat: BeatEvent | null
  play: (pattern: ClickPattern, bars: number) => void
  stop: () => void
}

/** Runs the click on a port and follows its events (RF-30, RF-3B). */
export const useClickSession = (port: MetronomePort, pattern: ClickPattern): ClickSession => {
  const [status, setStatus] = useState<ClickSessionStatus>('idle')
  const [beat, setBeat] = useState<BeatEvent | null>(null)
  const sentPattern = useRef<ClickPattern | null>(null)

  useEffect(() => port.subscribe({
    onBeat: setBeat,
    onEnded: () => {
      setStatus('idle')
      setBeat(null)
    },
    onInterrupted: () => {
      setStatus('interrupted')
      setBeat(null)
    },
  }), [port])

  useEffect(() => () => {
    port.stop()
  }, [port])

  // RF-06: a change while playing applies from the next bar line.
  useEffect(() => {
    if (status === 'playing' && sentPattern.current !== pattern) {
      port.update(pattern)
      sentPattern.current = pattern
    }
  }, [port, pattern, status])

  const play = useCallback((next: ClickPattern, bars: number) => {
    setBeat(null)
    sentPattern.current = next
    setStatus(port.start(next, bars) ? 'playing' : 'failed')
  }, [port])

  const stop = useCallback(() => {
    port.stop()
    setStatus('idle')
    setBeat(null)
  }, [port])

  return { status, beat, play, stop }
}

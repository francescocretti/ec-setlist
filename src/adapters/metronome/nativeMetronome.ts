import Metronome from '../../../modules/metronome'

import type { MetronomePort } from '../../features/metronomo/metronomePort'
import type { ClickPattern } from '../../features/metronomo/metronomo.types'

/**
 * STRUCT-PORT-001: the metronome port on the native Oboe engine.
 *
 * Each start and update sends a sequence number; the engine stamps it on the
 * beats of that pattern, and the adapter turns it back into the pattern.
 */
export const createNativeMetronome = (): MetronomePort => {
  let lastSequence = 0
  const patterns = new Map<number, ClickPattern>()

  const register = (pattern: ClickPattern): number => {
    lastSequence += 1
    patterns.set(lastSequence, pattern)
    return lastSequence
  }

  return {
    start: (pattern, bars) => {
      patterns.clear()
      return Metronome.start(pattern.pulsesPerMinute, pattern.accents, bars, register(pattern))
    },
    update: (pattern) =>
      Metronome.update(pattern.pulsesPerMinute, pattern.accents, register(pattern)),
    stop: () => {
      patterns.clear()
      Metronome.stop()
    },
    getStats: () => Metronome.getStats(),
    subscribe: (listener) => {
      const subscriptions = [
        Metronome.addListener('onBeat', ({ bar, pulseInBar, accent, sequence }) => {
          const pattern = patterns.get(sequence)
          if (pattern === undefined) {
            // A beat of a run already stopped or replaced.
            return
          }
          // Older patterns will not sound again.
          for (const older of patterns.keys()) {
            if (older < sequence) {
              patterns.delete(older)
            }
          }
          listener.onBeat({ bar, pulseInBar, accent, pattern })
        }),
        Metronome.addListener('onEnded', ({ sequence }) => {
          if (!patterns.has(sequence)) {
            // The end of a run already stopped or replaced by a new start:
            // passing it on would show the new run as stopped.
            return
          }
          patterns.clear()
          listener.onEnded()
        }),
        Metronome.addListener('onInterrupted', listener.onInterrupted),
        Metronome.addListener('onError', listener.onError),
      ]
      return () => {
        for (const subscription of subscriptions) {
          subscription.remove()
        }
      }
    },
  }
}

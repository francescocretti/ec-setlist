import Metronome from '../../../modules/metronome'

import type { MetronomePort } from '../../features/metronomo/metronomePort'

/** STRUCT-PORT-001: the metronome port on the native Oboe engine. */
export const createNativeMetronome = (): MetronomePort => ({
  start: (pattern, bars) => Metronome.start(pattern.pulsesPerMinute, pattern.accents, bars),
  update: (pattern) => {
    Metronome.update(pattern.pulsesPerMinute, pattern.accents)
  },
  stop: () => {
    Metronome.stop()
  },
  getStats: () => Metronome.getStats(),
  subscribe: (listener) => {
    const subscriptions = [
      Metronome.addListener('onBeat', ({ bar, pulseInBar, accent }) => {
        listener.onBeat({ bar, pulseInBar, accent })
      }),
      Metronome.addListener('onEnded', listener.onEnded),
      Metronome.addListener('onInterrupted', listener.onInterrupted),
    ]
    return () => {
      for (const subscription of subscriptions) {
        subscription.remove()
      }
    }
  },
})

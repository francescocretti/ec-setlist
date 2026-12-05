import { NativeModule, requireNativeModule } from 'expo'

import type { MetronomeEvents, MetronomeStats, NativeAccent } from './Metronome.types'

declare class MetronomeNativeModule extends NativeModule<MetronomeEvents> {
  /**
   * Starts the click; `bars` 0 means continuous. Returns false if audio failed.
   * Beats played with this pattern carry `sequence`.
   */
  start(pulsesPerMinute: number, accents: NativeAccent[], bars: number, sequence: number): boolean
  /** Applies a new tempo or metre from the next bar line; its beats carry `sequence`. */
  update(pulsesPerMinute: number, accents: NativeAccent[], sequence: number): boolean
  stop(): void
  getStats(): MetronomeStats
}

export default requireNativeModule<MetronomeNativeModule>('Metronome')

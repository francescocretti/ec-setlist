import { StatusBar } from 'expo-status-bar'
import { type ReactElement, useMemo } from 'react'

import { createNativeMetronome } from '../adapters/metronome/nativeMetronome'
import { ProvaMetronomoScreen } from '../features/prova-metronomo/ProvaMetronomoScreen'

/** Composition root: wires the native adapters into the features. */
export const App = (): ReactElement => {
  const metronome = useMemo(() => createNativeMetronome(), [])
  return (
    <>
      <StatusBar style="light" />
      <ProvaMetronomoScreen metronome={metronome} />
    </>
  )
}

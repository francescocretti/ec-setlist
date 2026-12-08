import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ProvaMetronomoScreen } from '../features/prova-metronomo/ProvaMetronomoScreen'
import { useDependencies } from '../root/dependencies'
import { COLORS } from '../theme/theme.constants'

/** Route "/prova-metronomo": the technical test, for the manual checks. */
const ProvaMetronomoRoute = (): ReactElement => {
  const { metronome } = useDependencies()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ProvaMetronomoScreen
        metronome={metronome}
        onBack={() => {
          router.back()
        }}
      />
    </SafeAreaView>
  )
}

export default ProvaMetronomoRoute

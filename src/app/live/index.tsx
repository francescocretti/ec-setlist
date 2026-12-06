import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { LiveChooseScreen } from '../../features/live/LiveChooseScreen'
import { useDependencies } from '../../root/dependencies'
import { STAGE_COLORS } from '../../theme/theme.constants'

/** Route "/live": choose the setlist to play. */
const LiveChooseRoute = (): ReactElement => {
  const { setlists } = useDependencies()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: STAGE_COLORS.background }}>
      <LiveChooseScreen
        onCancel={() => {
          router.back()
        }}
        onChoose={(id) => {
          // The choice is not a step to go back to: leaving the Live goes to Modifica.
          router.replace({ pathname: '/live/[id]', params: { id: String(id) } })
        }}
        repository={setlists}
      />
    </SafeAreaView>
  )
}

export default LiveChooseRoute

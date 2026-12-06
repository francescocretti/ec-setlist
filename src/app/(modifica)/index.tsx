import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SetlistListScreen } from '../../features/scalette/SetlistListScreen'
import { useDependencies } from '../../root/dependencies'
import { useFocusReloadKey } from '../../root/routing'
import { COLORS } from '../../theme/theme.constants'

/** Route "/": the setlists, where the app opens. */
const ScaletteRoute = (): ReactElement => {
  const { setlists } = useDependencies()
  const reloadKey = useFocusReloadKey()
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SetlistListScreen
        onCreate={() => {
          router.push('/scaletta/nuova')
        }}
        onLive={() => {
          router.push('/live')
        }}
        onSettings={() => {
          router.push('/impostazioni')
        }}
        onOpen={(id) => {
          router.push({ pathname: '/scaletta/[id]', params: { id: String(id) } })
        }}
        reloadKey={reloadKey}
        repository={setlists}
      />
    </SafeAreaView>
  )
}

export default ScaletteRoute

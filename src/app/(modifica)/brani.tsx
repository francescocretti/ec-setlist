import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SongListScreen } from '../../features/brani/SongListScreen'
import { useDependencies } from '../../root/dependencies'
import { useFocusReloadKey } from '../../root/routing'
import { COLORS } from '../../theme/theme.constants'

/** Route "/brani": the song archive. */
const BraniRoute = (): ReactElement => {
  const { songs } = useDependencies()
  // Back from the song form: read the archive again.
  const reloadKey = useFocusReloadKey()

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SongListScreen
        onCreate={() => {
          router.push('/brano/nuovo')
        }}
        onSettings={() => {
          router.push('/impostazioni')
        }}
        onOpen={(id) => {
          router.push({ pathname: '/brano/[id]', params: { id: String(id) } })
        }}
        reloadKey={reloadKey}
        repository={songs}
      />
    </SafeAreaView>
  )
}

export default BraniRoute

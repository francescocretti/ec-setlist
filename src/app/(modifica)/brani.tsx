import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { View } from 'react-native'

import { SongListScreen } from '../../features/brani/SongListScreen'
import { useDependencies } from '../../root/dependencies'
import { useFocusReloadKey } from '../../root/routing'
import { COLORS } from '../../theme/theme.constants'

/** Route "/brani": the song archive. */
const BraniRoute = (): ReactElement => {
  const { songs, setlists } = useDependencies()
  // Back from the song form: read the archive again.
  const reloadKey = useFocusReloadKey()

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SongListScreen
        countSetlists={setlists.countContaining}
        onCreate={() => {
          router.push('/brano/nuovo')
        }}
        onOpen={(id) => {
          router.push({ pathname: '/brano/[id]', params: { id: String(id) } })
        }}
        reloadKey={reloadKey}
        repository={songs}
      />
    </View>
  )
}

export default BraniRoute

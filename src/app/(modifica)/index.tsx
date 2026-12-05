import { router, useFocusEffect } from 'expo-router'
import { type ReactElement, useCallback, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SongListScreen } from '../../features/brani/SongListScreen'
import { useDependencies } from '../../root/dependencies'
import { COLORS } from '../../theme/theme.constants'

/** Route "/": the song archive. */
const BraniRoute = (): ReactElement => {
  const { songs } = useDependencies()
  const [reloadKey, setReloadKey] = useState(0)

  // Back from the song form: read the archive again.
  useFocusEffect(useCallback(() => {
    setReloadKey((key) => key + 1)
  }, []))

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SongListScreen
        onCreate={() => {
          router.push('/brano/nuovo')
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

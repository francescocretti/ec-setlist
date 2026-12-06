import { router, useLocalSearchParams } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SongPickerScreen } from '../../../features/scalette/SongPickerScreen'
import { useDependencies } from '../../../root/dependencies'
import { idParam, useFocusReloadKey } from '../../../root/routing'
import { COLORS } from '../../../theme/theme.constants'

/** Route "/scaletta/[id]/aggiungi": songs of the archive to add. */
const AggiungiBraniRoute = (): ReactElement => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { setlists, songs } = useDependencies()
  // Back from a new song: it shows up already ticked.
  const reloadKey = useFocusReloadKey()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SongPickerScreen
        onDone={() => {
          router.back()
        }}
        onNewSong={() => {
          router.push({ pathname: '/brano/[id]', params: { id: 'nuovo', da: 'scaletta' } })
        }}
        reloadKey={reloadKey}
        setlistId={idParam(id)}
        setlists={setlists}
        songs={songs}
      />
    </SafeAreaView>
  )
}

export default AggiungiBraniRoute

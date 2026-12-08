import Constants from 'expo-constants'
import { router, useLocalSearchParams } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { exportSetlist } from '../../../features/dati/exportData'
import { SetlistScreen } from '../../../features/scalette/SetlistScreen'
import { useDependencies } from '../../../root/dependencies'
import { idParam, useFocusReloadKey } from '../../../root/routing'
import { COLORS } from '../../../theme/theme.constants'

/** Route "/scaletta/[id]": the songs and separators of a setlist. */
const ScalettaRoute = (): ReactElement => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { setlists, songs, data, files } = useDependencies()
  // Back from the details or the song picker: read the setlist again.
  const reloadKey = useFocusReloadKey()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SetlistScreen
        key={id}
        onBack={() => {
          if (router.canGoBack()) {
            router.back()
          } else {
            router.replace('/')
          }
        }}
        onAddSongs={() => {
          router.push({ pathname: '/scaletta/[id]/aggiungi', params: { id } })
        }}
        onDeleted={() => {
          router.back()
        }}
        onDuplicated={(copyId) => {
          router.replace({ pathname: '/scaletta/[id]', params: { id: String(copyId) } })
        }}
        onEditDetails={() => {
          router.push({ pathname: '/scaletta/[id]/dati', params: { id } })
        }}
        onShare={() => exportSetlist(idParam(id), {
          data,
          files,
          appVersion: Constants.expoConfig?.version ?? '',
        })}
        onStartLive={() => {
          router.push({ pathname: '/live/[id]', params: { id } })
        }}
        reloadKey={reloadKey}
        setlistId={idParam(id)}
        setlists={setlists}
        songs={songs}
      />
    </SafeAreaView>
  )
}

export default ScalettaRoute

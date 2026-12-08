import { router } from 'expo-router'
import { type ReactElement, useEffect } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ImportScreen } from '../features/dati/ImportScreen'
import { useDependencies } from '../root/dependencies'
import { COLORS } from '../theme/theme.constants'

/**
 * Route "/expo-sharing": Android opens it when a file is shared with EC
 * Setlist from another app (expo-sharing names it). The import starts from
 * that file; the app's own screens come after.
 */
const RicevutoRoute = (): ReactElement => {
  const { data, files } = useDependencies()

  // The shared file is read once: forget it when leaving.
  useEffect(() => () => {
    files.clearReceived()
  }, [files])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ImportScreen
        backTo="scalette"
        data={data}
        files={files}
        onCancel={() => {
          router.replace('/')
        }}
        onDone={() => {
          router.replace('/')
        }}
        received
      />
    </SafeAreaView>
  )
}

export default RicevutoRoute

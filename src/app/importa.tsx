import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ImportScreen } from '../features/dati/ImportScreen'
import { useDependencies } from '../root/dependencies'
import { COLORS } from '../theme/theme.constants'

/** Route "/importa": from the settings; a file of EC Setlist into the archive. */
const ImportaRoute = (): ReactElement => {
  const { data, files } = useDependencies()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ImportScreen
        data={data}
        files={files}
        onCancel={() => {
          router.back()
        }}
        onDone={() => {
          // The archive changed: back to the setlists, which read it again.
          router.dismissTo('/')
        }}
      />
    </SafeAreaView>
  )
}

export default ImportaRoute

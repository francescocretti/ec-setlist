import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SetlistDetailsScreen } from '../../features/scalette/SetlistDetailsScreen'
import { useDependencies } from '../../root/dependencies'
import { COLORS } from '../../theme/theme.constants'
import { pickDate } from '../../ui/pickDate'

/** Route "/scaletta/nuova": a new setlist, then straight into it. */
const NuovaScalettaRoute = (): ReactElement => {
  const { setlists } = useDependencies()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SetlistDetailsScreen
        onDone={(saved) => {
          if (saved === null) {
            router.back()
          } else {
            router.replace({ pathname: '/scaletta/[id]', params: { id: String(saved.id) } })
          }
        }}
        pickDate={pickDate}
        repository={setlists}
        setlistId={null}
      />
    </SafeAreaView>
  )
}

export default NuovaScalettaRoute

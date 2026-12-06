import { router, useLocalSearchParams } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { SetlistDetailsScreen } from '../../../features/scalette/SetlistDetailsScreen'
import { useDependencies } from '../../../root/dependencies'
import { idParam } from '../../../root/routing'
import { COLORS } from '../../../theme/theme.constants'
import { pickDate } from '../../../ui/pickDate'

/** Route "/scaletta/[id]/dati": name, date and venue. */
const DatiScalettaRoute = (): ReactElement => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { setlists } = useDependencies()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <SetlistDetailsScreen
        onDone={() => {
          router.back()
        }}
        pickDate={pickDate}
        repository={setlists}
        setlistId={idParam(id)}
      />
    </SafeAreaView>
  )
}

export default DatiScalettaRoute

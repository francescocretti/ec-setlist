import { Stack, useLocalSearchParams } from 'expo-router'
import type { ReactElement } from 'react'

import { LiveProvider } from '../../../features/live/LiveContext'
import { useLiveSession } from '../../../features/live/useLiveSession'
import { useDependencies } from '../../../root/dependencies'
import { idParam } from '../../../root/routing'
import { STAGE_COLORS } from '../../../theme/theme.constants'

/** One Live, shared by the setlist view and the song view. */
const LiveSetlistLayout = (): ReactElement => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { setlists, songs, liveSessions, settings } = useDependencies()
  const live = useLiveSession(
    { setlists, songs, sessions: liveSessions, settings },
    idParam(id),
  )
  return (
    <LiveProvider live={live}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: STAGE_COLORS.background },
        }}
      />
    </LiveProvider>
  )
}

export default LiveSetlistLayout

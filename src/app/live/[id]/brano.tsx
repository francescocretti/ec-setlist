import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useLive } from '../../../features/live/LiveContext'
import { LiveMissing } from '../../../features/live/LiveMissing'
import { LiveSongScreen } from '../../../features/live/LiveSongScreen'
import { useDependencies } from '../../../root/dependencies'
import { leaveLive } from '../../../root/leaveLive'
import { STAGE_COLORS } from '../../../theme/theme.constants'

/** Route "/live/[id]/brano": the current song. Android Back goes to the setlist. */
const LiveSongRoute = (): ReactElement => {
  const { metronome } = useDependencies()
  const { state, goTo } = useLive()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: STAGE_COLORS.background }}>
      {state.status === 'ready'
        ? (
            <LiveSongScreen
              autoStartClick={state.clickStart === 'subito'}
              metronome={metronome}
              onMove={goTo}
              onShowSetlist={() => {
                router.back()
              }}
              position={state.position}
              setlist={state.setlist}
            />
          )
        : <LiveMissing loading={state.status === 'loading'} onLeave={leaveLive} />}
    </SafeAreaView>
  )
}

export default LiveSongRoute

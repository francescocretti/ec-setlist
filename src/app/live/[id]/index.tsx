import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { type ReactElement, useCallback } from 'react'
import { Alert, BackHandler } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useLive } from '../../../features/live/LiveContext'
import { LiveMissing } from '../../../features/live/LiveMissing'
import { LiveSetlistScreen } from '../../../features/live/LiveSetlistScreen'
import { leaveLive } from '../../../root/leaveLive'
import { STAGE_COLORS } from '../../../theme/theme.constants'

/** Route "/live/[id]": the setlist view, the only way out of the Live. */
const LiveSetlistRoute = (): ReactElement => {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { state, goTo, end } = useLive()

  const exit = useCallback(() => {
    void end().then(leaveLive)
  }, [end])

  // RF-29: Android Back asks before leaving the Live.
  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('Uscire dal live?', 'Il live si chiude e torni a Modifica.', [
        { text: 'Annulla', style: 'cancel' },
        { text: 'Esci', style: 'destructive', onPress: exit },
      ])
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [exit]))

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: STAGE_COLORS.background }}>
      {state.status === 'ready'
        ? (
            <LiveSetlistScreen
              onExit={exit}
              onOpen={(position) => {
                goTo(position)
                router.push({ pathname: '/live/[id]/brano', params: { id } })
              }}
              position={state.position}
              setlist={state.setlist}
            />
          )
        : <LiveMissing loading={state.status === 'loading'} onLeave={exit} />}
    </SafeAreaView>
  )
}

export default LiveSetlistRoute

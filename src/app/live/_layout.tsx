import { useKeepAwake } from 'expo-keep-awake'
import { NavigationBar } from 'expo-navigation-bar'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import type { ReactElement } from 'react'

import { STAGE_COLORS } from '../../theme/theme.constants'

/**
 * RF-21: the Live is full screen with the screen kept on. The system bars
 * come back when the Live closes; a swipe from the edge shows them meanwhile.
 */
const LiveLayout = (): ReactElement => {
  useKeepAwake()
  return (
    <>
      <StatusBar hidden />
      <NavigationBar hidden />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: STAGE_COLORS.background },
        }}
      />
    </>
  )
}

export default LiveLayout

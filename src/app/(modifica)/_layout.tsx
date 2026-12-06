import { Tabs } from 'expo-router'
import type { ReactElement } from 'react'

import { useResumeLive } from '../../root/useResumeLive'
import { COLORS, FONT_SIZE_LABEL } from '../../theme/theme.constants'

/** Modifica: the bottom bar (docs/05-interfaccia.md). Asks to resume a Live. */
const ModificaLayout = (): ReactElement => {
  useResumeLive()
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: FONT_SIZE_LABEL },
        tabBarIconStyle: { display: 'none' },
        tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.border },
        sceneStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Scalette' }} />
      <Tabs.Screen name="brani" options={{ title: 'Brani' }} />
      <Tabs.Screen name="altro" options={{ title: 'Altro' }} />
    </Tabs>
  )
}

export default ModificaLayout

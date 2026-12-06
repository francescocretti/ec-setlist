import Ionicons from '@expo/vector-icons/Ionicons'
import { router, Tabs } from 'expo-router'
import type { ComponentProps, ReactElement } from 'react'
import type { ColorValue } from 'react-native'

import { useResumeLive } from '../../root/useResumeLive'
import { AppTopBar } from '../../ui/AppTopBar'
import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_LABEL,
  ICON_SIZE,
  SPACING_SM,
} from '../../theme/theme.constants'

type IconName = ComponentProps<typeof Ionicons>['name']

/** A tab icon: filled when selected, outlined otherwise. */
const tabIcon = (selected: IconName, idle: IconName) =>
  function TabIcon({ focused, color }: { focused: boolean, color: ColorValue }): ReactElement {
    return <Ionicons color={String(color)} name={focused ? selected : idle} size={ICON_SIZE} />
  }

/** Modifica: the bottom bar (docs/05-interfaccia.md). Asks to resume a Live. */
const ModificaLayout = (): ReactElement => {
  useResumeLive()
  return (
    <Tabs
      screenOptions={{
        // One slim bar for both tabs: the app name and the settings gear.
        header: () => (
          <AppTopBar
            onSettings={() => {
              router.push('/impostazioni')
            }}
          />
        ),
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: FONT_SIZE_LABEL, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: BORDER_THIN,
          paddingTop: SPACING_SM,
        },
        sceneStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Scalette', tabBarIcon: tabIcon('list', 'list-outline') }}
      />
      <Tabs.Screen
        name="brani"
        options={{
          title: 'Brani',
          tabBarIcon: tabIcon('musical-notes', 'musical-notes-outline'),
        }}
      />
    </Tabs>
  )
}

export default ModificaLayout

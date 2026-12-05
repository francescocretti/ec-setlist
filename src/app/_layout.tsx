import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import type { ReactElement } from 'react'

import { DependenciesProvider } from '../root/dependencies'
import { COLORS } from '../theme/theme.constants'

/** Expo Router root: dependencies, then the stack of screens. */
const RootLayout = (): ReactElement => (
  <DependenciesProvider>
    <StatusBar style="light" />
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    />
  </DependenciesProvider>
)

export default RootLayout

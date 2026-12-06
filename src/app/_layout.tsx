import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { DependenciesProvider } from '../root/dependencies'
import { COLORS } from '../theme/theme.constants'

/** Expo Router root: gestures (dragging), dependencies, the stack of screens. */
const RootLayout = (): ReactElement => (
  <GestureHandlerRootView style={styles.root}>
    <DependenciesProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
        }}
      />
    </DependenciesProvider>
  </GestureHandlerRootView>
)

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: COLORS.background } })

export default RootLayout

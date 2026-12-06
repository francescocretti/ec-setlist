import Ionicons from '@expo/vector-icons/Ionicons'
import type { ReactElement, ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import {
  COLORS,
  FONT_SIZE_TITLE,
  ICON_SIZE,
  MIN_TOUCH_TARGET,
  SPACING_SM,
} from '../theme/theme.constants'

type Props = {
  title: string
  /** The screen's own buttons, before the gear. */
  children?: ReactNode
  onSettings: () => void
}

/** The top of the two tabs of Modifica: title, actions, settings gear. */
export const TabHeader = ({ title, children, onSettings }: Props): ReactElement => (
  <View style={styles.header}>
    <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    {children}
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Impostazioni"
      onPress={onSettings}
      style={styles.gear}
    >
      <Ionicons color={COLORS.muted} name="settings-outline" size={ICON_SIZE} />
    </Pressable>
  </View>
)

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING_SM },
  title: { flex: 1, color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  gear: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
})

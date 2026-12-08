import Ionicons from '@expo/vector-icons/Ionicons'
import type { ReactElement } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_LABEL,
  ICON_SIZE_SMALL,
  MIN_TOUCH_TARGET,
  SPACING_SM,
  TITLE_LETTER_SPACING,
} from '../theme/theme.constants'

type Props = { onSettings: () => void }

/** The slim bar on top of Modifica: the app name in the middle, the gear on the right. */
export const AppTopBar = ({ onSettings }: Props): ReactElement => {
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        {/* Same width as the gear, so the name stays centred. */}
        <View style={styles.side} />
        <Text accessibilityRole="header" style={styles.name}>EC SETLIST</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Impostazioni"
          onPress={onSettings}
          style={styles.side}
        >
          <Ionicons color={COLORS.muted} name="settings-outline" size={ICON_SIZE_SMALL} />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: COLORS.background,
    borderBottomWidth: BORDER_THIN,
    borderBottomColor: COLORS.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING_SM,
  },
  side: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZE_LABEL,
    fontWeight: '700',
    letterSpacing: TITLE_LETTER_SPACING,
  },
})

import type { ReactElement, ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { COLORS, FONT_SIZE_TITLE, SPACING_SM } from '../theme/theme.constants'

type Props = {
  title: string
  /** The screen's own buttons, on the right. */
  children?: ReactNode
}

/** The top of the two tabs of Modifica: title and the screen's buttons. */
export const TabHeader = ({ title, children }: Props): ReactElement => (
  <View style={styles.header}>
    <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    {children}
  </View>
)

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING_SM },
  title: { flex: 1, color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
})

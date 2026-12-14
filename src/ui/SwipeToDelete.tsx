import type { ReactElement, ReactNode } from 'react'
import { Pressable, type StyleProp, StyleSheet, Text, type ViewStyle } from 'react-native'
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable'

import {
  BORDER_THICK,
  COLORS,
  FONT_SIZE_BODY,
  MIN_TOUCH_TARGET,
  RADIUS_MD,
  SPACING_SM,
  SWIPE_ACTION_WIDTH,
} from '../theme/theme.constants'

type Props = {
  /** What TalkBack says for the row. */
  accessibilityLabel: string
  /** The name in "Elimina …", for the button behind the row. */
  name: string
  onPress: () => void
  /** Asks for confirmation: a swipe alone never deletes. */
  onDelete: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const DELETE_ACTION = 'delete'

/**
 * RF-08, RF-16: a list row that a swipe to the left slides away from an
 * "Elimina" button. TalkBack users get the same through the "Elimina"
 * action of the row (WCAG 2.5.1).
 */
export const SwipeToDelete = (
  { accessibilityLabel, name, onPress, onDelete, style, children }: Props,
): ReactElement => (
  <ReanimatedSwipeable
    overshootRight={false}
    renderRightActions={(_progress, _translation, methods) => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Elimina ${name}`}
        onPress={() => {
          methods.close()
          onDelete()
        }}
        style={styles.action}
      >
        <Text style={styles.actionText}>Elimina</Text>
      </Pressable>
    )}
  >
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityActions={[{ name: DELETE_ACTION, label: 'Elimina' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === DELETE_ACTION) {
          onDelete()
        }
      }}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  </ReanimatedSwipeable>
)

const styles = StyleSheet.create({
  action: {
    width: SWIPE_ACTION_WIDTH,
    minHeight: MIN_TOUCH_TARGET,
    marginLeft: SPACING_SM,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THICK,
    borderColor: COLORS.danger,
    backgroundColor: COLORS.surfaceRaised,
  },
  actionText: { color: COLORS.danger, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
})

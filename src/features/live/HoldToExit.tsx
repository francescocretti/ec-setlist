import { type ReactElement, useState } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THICK,
  RADIUS_MD,
  SPACING_LG,
  SPACING_XS,
  STAGE_COLORS,
  STAGE_FONT_SIZE_LABEL,
  STAGE_TOUCH_TARGET,
} from '../../theme/theme.constants'
import { EXIT_HOLD_MS } from './live.constants'

type Props = { onExit: () => void }

/**
 * RF-29: "Esci" leaves only when held for a second, with a bar that fills
 * meanwhile. A short tap says how. TalkBack: double tap and hold.
 */
export const HoldToExit = ({ onExit }: Props): ReactElement => {
  const [progress] = useState(() => new Animated.Value(0))
  const [hint, setHint] = useState(false)

  const fill = () => {
    Animated.timing(progress, {
      toValue: 1,
      duration: EXIT_HOLD_MS,
      // Linear: the bar shows the time left.
      easing: (time) => time,
      useNativeDriver: true,
    }).start()
  }

  const reset = () => {
    progress.stopAnimation()
    progress.setValue(0)
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Esci dal live"
        accessibilityHint="Tieni premuto un secondo"
        delayLongPress={EXIT_HOLD_MS}
        onLongPress={onExit}
        onPress={() => {
          setHint(true)
        }}
        onPressIn={fill}
        onPressOut={reset}
        style={styles.button}
      >
        <Animated.View
          style={[styles.fill, { transform: [{ scaleX: progress }] }]}
        />
        <Text style={styles.text}>Esci</Text>
      </Pressable>
      {hint && <Text style={styles.hint}>Tieni premuto</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: SPACING_XS },
  button: {
    minHeight: STAGE_TOUCH_TARGET,
    minWidth: STAGE_TOUCH_TARGET,
    paddingHorizontal: SPACING_LG,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THICK,
    borderColor: STAGE_COLORS.muted,
  },
  // Grows from the left edge: scaled around the centre, so it spans the button.
  fill: { ...StyleSheet.absoluteFill, backgroundColor: STAGE_COLORS.command },
  text: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_LABEL, fontWeight: '700' },
  hint: { color: STAGE_COLORS.muted, fontSize: STAGE_FONT_SIZE_LABEL },
})

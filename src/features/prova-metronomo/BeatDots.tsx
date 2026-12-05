import type { ReactElement } from 'react'
import { StyleSheet, View } from 'react-native'

import type { BeatEvent } from '../metronomo/metronomePort'
import type { AccentLevel } from '../metronomo/metronomo.types'
import {
  COLORS,
  SPACING_MD,
  RADIUS_PILL,
  BORDER_THICK,
} from '../../theme/theme.constants'
import { DOT_SIZE } from './prova-metronomo.constants'

type Props = {
  accents: readonly AccentLevel[]
  beat: BeatEvent | null
}

const STRONG: AccentLevel = 2
const SECONDARY: AccentLevel = 1

const activeColor = (accent: AccentLevel): string => {
  if (accent === STRONG) {
    return COLORS.gold
  }
  return accent === SECONDARY ? COLORS.primary : COLORS.text
}

/** RF-34: one dot per pulse of the bar; the sounding one lights up. */
export const BeatDots = ({ accents, beat }: Props): ReactElement => (
  <View
    accessibilityLabel={beat === null
      ? `${String(accents.length)} battiti per battuta`
      : `Battito ${String(beat.pulseInBar + 1)} di ${String(accents.length)}`}
    style={styles.row}
  >
    {accents.map((accent, index) => {
      const active = beat?.pulseInBar === index
      return (
        <View
          // The dots are positional: the index is their identity.

          key={index}
          style={[
            styles.dot,
            accent === STRONG && styles.strong,
            active && { backgroundColor: activeColor(accent), borderColor: activeColor(accent) },
          ]}
        />
      )
    })}
  </View>
)

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING_MD,
    paddingVertical: SPACING_MD,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: RADIUS_PILL,
    borderWidth: BORDER_THICK,
    // WCAG 1.4.11: at least 3:1 on the background (COLORS.border is 1.3:1).
    borderColor: COLORS.muted,
  },
  strong: { borderColor: COLORS.gold },
})

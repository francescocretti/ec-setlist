import type { ReactElement } from 'react'
import { StyleSheet, View } from 'react-native'

import type { BeatEvent } from './metronomePort'
import type { AccentLevel } from './metronomo.types'
import {
  COLORS,
  SPACING_MD,
  RADIUS_PILL,
  BORDER_THICK,
} from '../../theme/theme.constants'
import { DOT_SIZE, DOT_SIZE_SECONDARY, DOT_SIZE_STRONG } from './metronomo.constants'

type Props = {
  accents: readonly AccentLevel[]
  beat: BeatEvent | null
  /** Size of the dots: 1 in Modifica, larger on stage. */
  scale?: number
}

const STRONG: AccentLevel = 2
const SECONDARY: AccentLevel = 1

const activeColor = (accent: AccentLevel): string => {
  if (accent === STRONG) {
    return COLORS.gold
  }
  return accent === SECONDARY ? COLORS.primary : COLORS.text
}

const SIZES: Record<AccentLevel, number> = {
  0: DOT_SIZE,
  [SECONDARY]: DOT_SIZE_SECONDARY,
  [STRONG]: DOT_SIZE_STRONG,
}

const ACCENT_NAMES: Record<AccentLevel, string> = {
  0: 'normale',
  [SECONDARY]: 'accento leggero',
  [STRONG]: 'accento forte',
}

const positionsOf = (accents: readonly AccentLevel[], level: AccentLevel): string =>
  accents
    .flatMap((accent, index) => (accent === level ? [String(index + 1)] : []))
    .join(', ')

/** Describes the bar for TalkBack: pulses and where the accents fall. */
export const describeBar = (accents: readonly AccentLevel[]): string => {
  const parts = [`${String(accents.length)} battiti per battuta`]
  const strong = positionsOf(accents, STRONG)
  const secondary = positionsOf(accents, SECONDARY)
  if (strong !== '') {
    parts.push(`accento forte su ${strong}`)
  }
  if (secondary !== '') {
    parts.push(`leggero su ${secondary}`)
  }
  return parts.join(', ')
}

/**
 * RF-34: one dot per pulse of the bar; the sounding one lights up.
 * A11Y-VISUAL-001: accents differ in size as well as colour.
 */
export const BeatDots = ({ accents, beat, scale = 1 }: Props): ReactElement => {
  const sounding = beat === null ? undefined : accents[beat.pulseInBar]
  return (
    <View
      // One TalkBack stop that reads the label, not the dots one by one.
      accessible
      accessibilityRole="text"
      accessibilityLabel={beat === null || sounding === undefined
        ? describeBar(accents)
        : `Battito ${String(beat.pulseInBar + 1)} di ${String(accents.length)}, `
          + ACCENT_NAMES[sounding]}
      style={styles.row}
    >
      {accents.map((accent, index) => {
        const active = beat?.pulseInBar === index
        const size = SIZES[accent] * scale
        return (
          <View
            // The dots are positional: the index is their identity.
            key={index}
            style={[
              styles.dot,
              { width: size, height: size },
              accent === STRONG && styles.strong,
              active && { backgroundColor: activeColor(accent), borderColor: activeColor(accent) },
            ]}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING_MD,
    paddingVertical: SPACING_MD,
  },
  dot: {
    borderRadius: RADIUS_PILL,
    borderWidth: BORDER_THICK,
    // WCAG 1.4.11: at least 3:1 on the background (COLORS.border is 1.3:1).
    borderColor: COLORS.muted,
  },
  strong: { borderColor: COLORS.gold },
})

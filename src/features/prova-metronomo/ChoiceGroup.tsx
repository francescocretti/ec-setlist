import type { ReactElement } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import {
  COLORS,
  MIN_TOUCH_TARGET,
  SPACING_SM,
  SPACING_MD,
  RADIUS_MD,
  BORDER_THIN,
} from '../../theme/theme.constants'
import { BODY_FONT_SIZE, LABEL_FONT_SIZE } from './prova-metronomo.constants'

export type Choice<T> = { value: T, label: string }

type Props<T> = {
  label: string
  choices: readonly Choice<T>[]
  selected: T
  onSelect: (value: T) => void
}

/** A labelled row of mutually exclusive options. */
export const ChoiceGroup = <T,>({ label, choices, selected, onSelect }: Props<T>): ReactElement => (
  <View style={styles.group}>
    <Text style={styles.label}>{label}</Text>
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
      {choices.map((choice) => {
        const isSelected = Object.is(choice.value, selected)
        return (
          <Pressable
            key={choice.label}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => {
              onSelect(choice.value)
            }}
            style={[styles.choice, isSelected && styles.selected]}
          >
            <Text style={[styles.text, isSelected && styles.selectedText]}>{choice.label}</Text>
          </Pressable>
        )
      })}
    </View>
  </View>
)

const styles = StyleSheet.create({
  group: { gap: SPACING_SM },
  label: {
    color: COLORS.muted,
    fontSize: LABEL_FONT_SIZE,
    textTransform: 'uppercase',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING_SM },
  choice: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_MD,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceRaised,
  },
  selected: { borderColor: COLORS.gold, backgroundColor: COLORS.goldSoft },
  text: { color: COLORS.text, fontSize: BODY_FONT_SIZE },
  selectedText: { color: COLORS.gold, fontWeight: '700' },
})

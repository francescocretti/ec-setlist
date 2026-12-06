import { type ReactElement, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  MIN_TOUCH_TARGET,
  OPACITY_DISABLED,
  RADIUS_LG,
  RADIUS_MD,
  SPACING_MD,
  SPACING_SM,
} from '../../theme/theme.constants'
import { MAX_SEPARATOR_LABEL_LENGTH, SEPARATOR_PRESETS } from './scalette.constants'
import { separatorLabel } from './setlist'

type Props = {
  onAdd: (label: string) => void
  onClose: () => void
}

/** RF-13: a ready-made separator or one with a label of your own. */
export const SeparatorPanel = ({ onAdd, onClose }: Props): ReactElement => {
  const [label, setLabel] = useState('')
  const custom = separatorLabel(label)

  return (
    <View style={styles.panel}>
      <Text style={styles.label}>Separatore</Text>
      <View style={styles.row}>
        {SEPARATOR_PRESETS.map((preset) => (
          <Pressable
            key={preset}
            accessibilityRole="button"
            accessibilityLabel={`Aggiungi il separatore ${preset}`}
            onPress={() => {
              onAdd(preset)
            }}
            style={styles.chip}
          >
            <Text style={styles.text}>{preset}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="Etichetta del separatore"
          maxLength={MAX_SEPARATOR_LABEL_LENGTH}
          onChangeText={setLabel}
          placeholder="Altra etichetta"
          placeholderTextColor={COLORS.muted}
          style={styles.input}
          value={label}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Aggiungi questa etichetta"
          accessibilityState={{ disabled: custom === null }}
          disabled={custom === null}
          onPress={() => {
            if (custom !== null) {
              onAdd(custom)
              setLabel('')
            }
          }}
          style={[styles.chip, custom === null && styles.disabled]}
        >
          <Text style={styles.text}>Aggiungi</Text>
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
        <Text style={styles.text}>Chiudi</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  panel: {
    gap: SPACING_SM,
    padding: SPACING_MD,
    borderRadius: RADIUS_LG,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.surface,
  },
  label: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL, textTransform: 'uppercase' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING_SM },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_MD,
    justifyContent: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceRaised,
  },
  disabled: { opacity: OPACITY_DISABLED },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: FONT_SIZE_BODY,
  },
  close: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', alignItems: 'center' },
  text: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
})

import { type ReactElement, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  MIN_TOUCH_TARGET,
  RADIUS_MD,
  SPACING_MD,
} from '../../theme/theme.constants'

type Props = {
  /** RF-40: shares every song and setlist as a file. */
  onExport: () => Promise<void>
  /** RF-41: opens the import. */
  onImport: () => void
}

/** The data rows of the settings: export all, import a file. */
export const DataRows = ({ onExport, onImport }: Props): ReactElement => {
  const [problem, setProblem] = useState<string | null>(null)
  return (
    <View style={styles.group}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Brani e scalette in un file, da mandare o tenere come copia"
        onPress={() => {
          setProblem(null)
          onExport().catch(() => {
            setProblem('Non riesco a esportare i dati. Riprova.')
          })
        }}
        style={styles.row}
      >
        <Text style={styles.rowText}>Esporta tutto</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Brani e scalette da un file di EC Setlist"
        onPress={onImport}
        style={styles.row}
      >
        <Text style={styles.rowText}>Importa da file</Text>
      </Pressable>
      {problem !== null && <Text style={styles.error}>{problem}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  group: { gap: SPACING_MD },
  row: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  rowText: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
})

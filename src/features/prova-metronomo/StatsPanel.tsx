import type { ReactElement } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import type { MetronomeStats } from '../metronomo/metronomePort'
import {
  COLORS,
  SPACING_SM,
  SPACING_MD,
  SPACING_LG,
  RADIUS_LG,
  BORDER_THIN,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
} from '../../theme/theme.constants'
import { formatStats } from './statsFormat'

type Props = { stats: MetronomeStats | null }

/** RNF-02 evidence: what the phone measures while the click runs. */
export const StatsPanel = ({ stats }: Props): ReactElement => (
  <View style={styles.panel}>
    <Text accessibilityRole="header" style={styles.title}>Misure</Text>
    {stats === null
      ? <Text style={styles.note}>Avvia il click per vedere le misure.</Text>
      : formatStats(stats).map((row) => (
          <View key={row.label} style={styles.row}>
            <Text style={styles.label}>{row.label}</Text>
            <Text style={styles.value}>{row.value}</Text>
          </View>
        ))}
    <Text style={styles.note}>
      Lo scarto confronta ogni click con l&apos;orologio del telefono. Se cresce piano e in modo
      costante è la tolleranza del quarzo audio (pochi ppm, inudibile); salti o xrun sopra zero
      sarebbero un problema.
    </Text>
  </View>
)

const styles = StyleSheet.create({
  panel: {
    gap: SPACING_SM,
    padding: SPACING_LG,
    borderRadius: RADIUS_LG,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  title: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACING_MD },
  label: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, flexShrink: 1 },
  value: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontVariant: ['tabular-nums'] },
  note: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
})

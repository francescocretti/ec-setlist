import { type ReactElement, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { MAX_BPM, MIN_BPM } from '../metronomo/metronomo.constants'
import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_DISPLAY,
  FONT_SIZE_LABEL,
  MIN_TOUCH_TARGET,
  RADIUS_MD,
  SPACING_SM,
} from '../../theme/theme.constants'
import { DEFAULT_BPM, LARGE_BPM_STEP, SMALL_BPM_STEP, TAP_MIN_TAPS } from './brani.constants'
import { addTap, bpmFromTaps } from './tapTempo'

type Props = {
  bpm: number | null
  onChange: (bpm: number | null) => void
  /** Milliseconds for tap tempo; injectable for tests. */
  now?: () => number
}

const clamp = (bpm: number): number => Math.min(MAX_BPM, Math.max(MIN_BPM, bpm))

/** BPM with steps, tap tempo (RF-04) and "Senza BPM" (RF-36). */
export const BpmField = ({ bpm, onChange, now = Date.now }: Props): ReactElement => {
  const [taps, setTaps] = useState<number[]>([])

  const step = (amount: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${amount > 0 ? 'Aumenta' : 'Diminuisci'} di ${String(Math.abs(amount))} BPM`}
      onPress={() => {
        onChange(clamp((bpm ?? DEFAULT_BPM) + (bpm === null ? 0 : amount)))
      }}
      style={styles.step}
    >
      <Text style={styles.stepText}>{amount > 0 ? `+${String(amount)}` : String(amount)}</Text>
    </Pressable>
  )

  const tap = () => {
    const next = addTap(taps, now())
    setTaps(next)
    const proposed = bpmFromTaps(next)
    if (proposed !== null) {
      onChange(proposed)
    }
  }

  const tapsLeft = TAP_MIN_TAPS - taps.length

  return (
    <View style={styles.field}>
      <Text style={styles.label}>BPM</Text>
      <View style={styles.row}>
        {step(-LARGE_BPM_STEP)}
        {step(-SMALL_BPM_STEP)}
        <Text
          accessibilityLabel={bpm === null ? 'Senza BPM' : `${String(bpm)} BPM`}
          accessibilityLiveRegion="polite"
          style={[styles.value, bpm === null && styles.noValue]}
        >
          {bpm ?? '—'}
        </Text>
        {step(SMALL_BPM_STEP)}
        {step(LARGE_BPM_STEP)}
      </View>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Batti il tempo"
          accessibilityHint="Tocca a tempo: il BPM si aggiorna dal quarto tocco"
          onPress={tap}
          style={[styles.wide, styles.tap]}
        >
          <Text style={styles.stepText}>
            {tapsLeft > 0 && taps.length > 0 ? `Tap (ancora ${String(tapsLeft)})` : 'Tap'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: bpm === null }}
          onPress={() => {
            setTaps([])
            onChange(bpm === null ? DEFAULT_BPM : null)
          }}
          style={[styles.wide, bpm === null && styles.checked]}
        >
          <Text style={[styles.stepText, bpm === null && styles.checkedText]}>Senza BPM</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: SPACING_SM },
  label: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING_SM },
  value: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE_DISPLAY,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  noValue: { color: COLORS.muted },
  step: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceRaised,
  },
  wide: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceRaised,
  },
  tap: { borderColor: COLORS.primary },
  checked: { borderColor: COLORS.gold, backgroundColor: COLORS.goldSoft },
  stepText: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  checkedText: { color: COLORS.gold },
})

import { useKeepAwake } from 'expo-keep-awake'
import { type ReactElement, useEffect, useMemo, useState } from 'react'
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import {
  barsForMode,
  buildClickPattern,
  DEFAULT_EIGHTH_OPTIONS,
  isCompound,
} from '../metronomo/clickPattern'
import { formatMetre, parseMetre } from '../metronomo/metre'
import type { MetronomePort, MetronomeStats } from '../metronomo/metronomePort'
import {
  COUNT_IN_BARS,
  EIGHTHS_PER_WHOLE,
  MAX_BPM,
  METRE_LABELS,
  MIN_BPM,
} from '../metronomo/metronomo.constants'
import type {
  ClickMode,
  CompoundSubdivision,
  EighthMetreOptions,
  EighthMetreReference,
} from '../metronomo/metronomo.types'
import {
  COLORS,
  MIN_TOUCH_TARGET,
  SPACING_SM,
  SPACING_LG,
  SPACING_XL,
  SPACING_XXL,
  RADIUS_MD,
  RADIUS_LG,
  BORDER_THIN,
  BORDER_THICK,
  FONT_SIZE_BODY,
  FONT_SIZE_DISPLAY,
  FONT_SIZE_LARGE,
  FONT_SIZE_TITLE,
} from '../../theme/theme.constants'
import { type Choice, ChoiceGroup } from '../../ui/ChoiceGroup'
import {
  DEFAULT_BPM,
  DEFAULT_METRE_LABEL,
  LARGE_BPM_STEP,
  PLAY_BUTTON_HEIGHT,
  SMALL_BPM_STEP,
  STATS_INTERVAL_MS,
} from './prova-metronomo.constants'
import { BackLink } from '../../ui/BackLink'
import { StatsPanel } from './StatsPanel'
import { BeatDots } from '../metronomo/BeatDots'
import { useClickSession } from '../metronomo/useClickSession'

type Props = { metronome: MetronomePort, onBack: () => void }

const MODE_CHOICES: readonly Choice<ClickMode>[] = [
  { value: 'attacco', label: `Attacco (${String(COUNT_IN_BARS)} battute)` },
  { value: 'continuo', label: 'Continuo' },
]
const REFERENCE_CHOICES: readonly Choice<EighthMetreReference>[] = [
  { value: 'semiminima', label: 'Semiminima ♩' },
  { value: 'semiminima-puntata', label: 'Semiminima puntata ♩.' },
]
const SUBDIVISION_CHOICES: readonly Choice<CompoundSubdivision>[] = [
  { value: 'crome', label: 'Tutte le crome' },
  { value: 'principali', label: 'Solo battiti principali' },
]
const metreChoices: readonly Choice<string>[] = METRE_LABELS
  .map((label) => ({ value: label, label }))

const clampBpm = (bpm: number): number => Math.min(MAX_BPM, Math.max(MIN_BPM, bpm))

const STATUS_MESSAGES = {
  interrupted: 'Uscita audio persa (cuffia scollegata?): click fermato.',
  failed: 'Non riesco ad avviare l\'audio del telefono.',
  rejected: 'Il cambio non è stato applicato: click fermato. Premi di nuovo CLICK.',
  error: 'Errore dell\'audio: click fermato. Premi di nuovo CLICK.',
} as const

/** Technical test of the native metronome (docs/features/prova-metronomo). */
export const ProvaMetronomoScreen = ({ metronome, onBack }: Props): ReactElement => {
  useKeepAwake()
  const [bpm, setBpm] = useState(DEFAULT_BPM)
  const [metreLabel, setMetreLabel] = useState(DEFAULT_METRE_LABEL)
  const metre = useMemo(() => parseMetre(metreLabel), [metreLabel])
  const [mode, setMode] = useState<ClickMode>('attacco')
  const [eighths, setEighths] = useState<EighthMetreOptions>(DEFAULT_EIGHTH_OPTIONS)
  const [stats, setStats] = useState<MetronomeStats | null>(null)

  const pattern = useMemo(() => buildClickPattern(bpm, metre, eighths), [bpm, metre, eighths])
  const session = useClickSession(metronome, pattern)
  const playing = session.status === 'playing'

  useEffect(() => {
    if (!playing) {
      return undefined
    }
    const timer = setInterval(() => {
      setStats(metronome.getStats())
    }, STATS_INTERVAL_MS)
    return () => {
      clearInterval(timer)
    }
  }, [metronome, playing])

  const changeMode = (next: ClickMode) => {
    setMode(next)
    if (playing) {
      session.play(pattern, barsForMode(next))
    }
  }

  const togglePlay = () => {
    if (playing) {
      session.stop()
      return
    }
    setStats(null)
    session.play(pattern, barsForMode(mode))
  }

  const stepButton = (step: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${step > 0 ? 'Aumenta' : 'Diminuisci'} di ${String(Math.abs(step))} BPM`}
      onPress={() => {
        setBpm((current) => clampBpm(current + step))
      }}
      style={styles.step}
    >
      <Text style={styles.stepText}>{step > 0 ? `+${String(step)}` : String(step)}</Text>
    </Pressable>
  )

  const message = session.status === 'idle' || session.status === 'playing'
    ? null
    : STATUS_MESSAGES[session.status]

  // A11Y-STATUS-001: every new notice is announced, also the same failure
  // twice in a row, which a live region would not repeat because its text
  // does not change. `session.change` marks each new status.
  useEffect(() => {
    if (message !== null) {
      AccessibilityInfo.announceForAccessibility(message)
    }
  }, [message, session.change])

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <BackLink onPress={onBack} to="impostazioni" />
      <Text accessibilityRole="header" style={styles.title}>Prova del metronomo</Text>

      <View style={styles.bpmRow}>
        {stepButton(-LARGE_BPM_STEP)}
        {stepButton(-SMALL_BPM_STEP)}
        <Text
          accessibilityLabel={`${String(bpm)} BPM`}
          accessibilityLiveRegion="polite"
          style={styles.bpm}
        >
          {bpm}
        </Text>
        {stepButton(SMALL_BPM_STEP)}
        {stepButton(LARGE_BPM_STEP)}
      </View>

      <ChoiceGroup
        choices={metreChoices}
        label="Metro"
        onSelect={setMetreLabel}
        selected={formatMetre(metre)}
      />
      <ChoiceGroup choices={MODE_CHOICES} label="Click" onSelect={changeMode} selected={mode} />
      {metre.denominator === EIGHTHS_PER_WHOLE && (
        <ChoiceGroup
          choices={REFERENCE_CHOICES}
          label="BPM riferito a"
          onSelect={(reference) => {
            setEighths((current) => ({ ...current, reference }))
          }}
          selected={eighths.reference}
        />
      )}
      {isCompound(metre) && (
        <ChoiceGroup
          choices={SUBDIVISION_CHOICES}
          label="Click su"
          onSelect={(subdivision) => {
            setEighths((current) => ({ ...current, subdivision }))
          }}
          selected={eighths.subdivision}
        />
      )}

      {/* RF-34: the bar that is sounding, which changes on the next bar line. */}
      <BeatDots accents={session.beat?.pattern.accents ?? pattern.accents} beat={session.beat} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? 'Ferma il click' : 'Avvia il click'}
        onPress={togglePlay}
        style={[styles.play, playing && styles.playing]}
      >
        <Text style={styles.playText}>{playing ? '■ STOP' : '▶ CLICK'}</Text>
      </Pressable>

      <Text style={styles.message}>{message ?? ''}</Text>

      <StatsPanel stats={stats} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: SPACING_XL, padding: SPACING_LG, paddingTop: SPACING_XXL },
  title: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  bpmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING_SM,
  },
  bpm: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE_DISPLAY,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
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
  stepText: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  play: {
    minHeight: PLAY_BUTTON_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_LG,
    borderWidth: BORDER_THICK,
    borderColor: COLORS.primary,
  },
  playing: { backgroundColor: COLORS.primary },
  playText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_LARGE, fontWeight: '800' },
  message: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
})

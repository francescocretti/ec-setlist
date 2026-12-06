import { type ReactElement, useEffect, useMemo, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Alert,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'

import { BeatDots } from '../metronomo/BeatDots'
import { barsForMode, buildClickPattern, DEFAULT_EIGHTH_OPTIONS } from '../metronomo/clickPattern'
import { parseMetre } from '../metronomo/metre'
import { METRE_LABELS } from '../metronomo/metronomo.constants'
import { BackLink, type BackDestination } from '../../ui/BackLink'
import type { MetronomePort } from '../metronomo/metronomePort'
import type { ClickPattern } from '../metronomo/metronomo.types'
import { useClickSession } from '../metronomo/useClickSession'
import {
  BORDER_THICK,
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  FONT_SIZE_LARGE,
  FONT_SIZE_TITLE,
  MIN_TOUCH_TARGET,
  RADIUS_LG,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  SPACING_XL,
  SPACING_XXL,
} from '../../theme/theme.constants'
import { type Choice, ChoiceGroup } from '../../ui/ChoiceGroup'
import {
  DEFAULT_BPM,
  NOTES_LINES,
  NOTES_MIN_HEIGHT,
  PREVIEW_BUTTON_HEIGHT,
} from './brani.constants'
import type { MetreLabel, SongClickMode, SongDraft, SongField } from './brani.types'
import { BpmField } from './BpmField'
import { EMPTY_SONG, hasClick, validateSong } from './song'
import { CLICK_MODE_LABELS } from './songLabels'
import type { SongRepository } from './songRepository'

type Props = {
  repository: SongRepository
  metronome: MetronomePort
  /** null: a new song. */
  songId: number | null
  /** RF-02: how many setlists contain the song. */
  countSetlists: (songId: number) => Promise<number>
  /** Back to the list, after saving, cancelling or deleting. */
  onDone: () => void
  /** Where the link at the top goes: the song list, or the song picker. */
  backTo?: BackDestination
}

type FormStatus = 'loading' | 'ready' | 'missing' | 'saving'

const METRE_CHOICES: readonly Choice<MetreLabel>[]
  = METRE_LABELS.map((label) => ({ value: label, label }))

const CLICK_CHOICES: readonly Choice<SongClickMode>[] = (['attacco', 'continuo', 'nessuno'] as const)
  .map((mode) => ({ value: mode, label: CLICK_MODE_LABELS[mode] }))

// Any valid pattern: the session needs one even when there is no click.
const SILENT_PATTERN: ClickPattern = buildClickPattern(DEFAULT_BPM, parseMetre(EMPTY_SONG.metre))

const patternOf = (song: SongDraft): ClickPattern =>
  song.bpm === null
    ? SILENT_PATTERN
    : buildClickPattern(song.bpm, parseMetre(song.metre), DEFAULT_EIGHTH_OPTIONS)

/** RF-02: the confirmation says how many setlists lose the song. */
const removalMessage = (title: string, setlists: number | null): string => {
  const archive = `"${title}" sarà tolto dall'archivio`
  if (setlists === null) {
    return `${archive} e dalle scalette che lo contengono.`
  }
  if (setlists === 0) {
    return `${archive}. Non è in nessuna scaletta.`
  }
  return setlists === 1
    ? `${archive}. È in 1 scaletta: sarà tolto anche da lì.`
    : `${archive}. È in ${String(setlists)} scalette: sarà tolto anche da lì.`
}

const previewBars = (song: SongDraft): number =>
  barsForMode(song.clickMode === 'continuo' ? 'continuo' : 'attacco')

/** A new song starts with a tempo: most songs have one. */
const NEW_SONG: SongDraft = { ...EMPTY_SONG, bpm: DEFAULT_BPM }

/** RF-01, RF-04, RF-05..RF-07: create or edit a song, with the click preview. */
export const SongFormScreen = (
  { repository, metronome, songId, countSetlists, onDone, backTo = 'brani' }: Props,
): ReactElement => {
  const [song, setSong] = useState<SongDraft>(NEW_SONG)
  const [status, setStatus] = useState<FormStatus>(songId === null ? 'ready' : 'loading')
  const [errors, setErrors] = useState<Partial<Record<SongField, string>>>({})
  const [failure, setFailure] = useState<string | null>(null)

  const pattern = useMemo(() => patternOf(song), [song])
  const session = useClickSession(metronome, pattern)
  const playing = session.status === 'playing'
  const bars = previewBars(song)

  useEffect(() => {
    if (songId === null) {
      return undefined
    }
    let current = true
    repository.get(songId).then(
      (found) => {
        if (!current) {
          return
        }
        if (found === null) {
          setStatus('missing')
          return
        }
        setSong({
          title: found.title,
          bpm: found.bpm,
          metre: found.metre,
          clickMode: found.clickMode,
          notes: found.notes,
        })
        setStatus('ready')
      },
      () => {
        if (current) {
          setStatus('missing')
        }
      },
    )
    return () => {
      current = false
    }
  }, [repository, songId])

  // RF-07: the preview stops when the app goes to the background.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        session.stop()
      }
    })
    return () => {
      subscription.remove()
    }
  }, [session])

  // A preview that can no longer play (no BPM, click "Nessuno") stops.
  useEffect(() => {
    if (playing && !hasClick(song)) {
      session.stop()
    }
  }, [playing, song, session])

  // Switching Attacco/Continuo while playing restarts with the new bars.
  const playingBars = useRef(bars)
  useEffect(() => {
    if (playing && bars !== playingBars.current) {
      playingBars.current = bars
      session.play(pattern, bars)
    }
  }, [bars, pattern, playing, session])

  const change = (changes: Partial<SongDraft>) => {
    setSong((current) => ({ ...current, ...changes }))
  }

  const leave = () => {
    session.stop()
    onDone()
  }

  const save = async () => {
    session.stop()
    const result = validateSong(song)
    if (!result.ok) {
      setErrors(result.errors)
      AccessibilityInfo.announceForAccessibility('Controlla i campi segnati.')
      return
    }
    setErrors({})
    setStatus('saving')
    try {
      if (songId === null) {
        await repository.create(result.song)
      } else {
        await repository.update(songId, result.song)
      }
      onDone()
    } catch {
      setStatus('ready')
      setFailure('Non riesco a salvare il brano. Riprova.')
    }
  }

  const confirmRemove = async () => {
    if (songId === null) {
      return
    }
    session.stop()
    const count = await countSetlists(songId).catch(() => null)
    Alert.alert('Eliminare il brano?', removalMessage(song.title, count), [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Elimina',
        style: 'destructive',
        onPress: () => {
          repository.remove(songId).then(onDone, () => {
            setFailure('Non riesco a eliminare il brano. Riprova.')
          })
        },
      },
    ])
  }

  const togglePreview = () => {
    if (playing) {
      session.stop()
      return
    }
    playingBars.current = bars
    session.play(pattern, bars)
  }

  // The link at the top is the same as Annulla.
  const back = <BackLink onPress={leave} to={backTo} />

  if (status === 'loading' || status === 'missing') {
    return (
      <View style={[styles.screen, styles.content]}>
        {back}
        <Text style={styles.info}>
          {status === 'loading' ? 'Carico il brano…' : 'Questo brano non c\'è più nell\'archivio.'}
        </Text>
      </View>
    )
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      style={styles.screen}
    >
      {back}
      <Text accessibilityRole="header" style={styles.title}>
        {songId === null ? 'Nuovo brano' : 'Modifica brano'}
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>Titolo</Text>
        <TextInput
          accessibilityLabel="Titolo"
          onChangeText={(title) => {
            change({ title })
          }}
          placeholder="Titolo del brano"
          placeholderTextColor={COLORS.muted}
          style={[styles.input, errors.title !== undefined && styles.inputError]}
          value={song.title}
        />
        {errors.title !== undefined && <Text style={styles.error}>{errors.title}</Text>}
      </View>

      <BpmField
        bpm={song.bpm}
        onChange={(bpm) => {
          change({ bpm })
        }}
      />
      {errors.bpm !== undefined && <Text style={styles.error}>{errors.bpm}</Text>}

      <ChoiceGroup
        choices={METRE_CHOICES}
        label="Metro"
        onSelect={(metre) => {
          change({ metre })
        }}
        selected={song.metre}
      />
      <ChoiceGroup
        choices={CLICK_CHOICES}
        label="Click"
        onSelect={(clickMode) => {
          change({ clickMode })
        }}
        selected={song.clickMode}
      />

      {hasClick(song) && (
        <View style={styles.preview}>
          <Text style={styles.label}>Anteprima</Text>
          <BeatDots
            accents={session.beat?.pattern.accents ?? pattern.accents}
            beat={session.beat}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Ferma l\'anteprima' : 'Ascolta l\'anteprima'}
            onPress={togglePreview}
            style={[styles.play, playing && styles.playing]}
          >
            <Text style={styles.playText}>{playing ? '■ Stop' : '▶ Anteprima'}</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Note</Text>
        <TextInput
          accessibilityLabel="Note"
          multiline
          numberOfLines={NOTES_LINES}
          onChangeText={(notes) => {
            change({ notes })
          }}
          placeholder="Accordatura, capotasto, suono, cambi di tempo…"
          placeholderTextColor={COLORS.muted}
          style={[styles.input, styles.notes]}
          textAlignVertical="top"
          value={song.notes}
        />
        {errors.notes !== undefined && <Text style={styles.error}>{errors.notes}</Text>}
      </View>

      {failure !== null && <Text style={styles.error}>{failure}</Text>}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: status === 'saving' }}
          disabled={status === 'saving'}
          onPress={() => {
            void save()
          }}
          style={styles.primary}
        >
          <Text style={styles.primaryText}>Salva</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={leave} style={styles.secondary}>
          <Text style={styles.secondaryText}>Annulla</Text>
        </Pressable>
      </View>
      {songId !== null && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void confirmRemove()
          }}
          style={styles.danger}
        >
          <Text style={styles.dangerText}>Elimina brano</Text>
        </Pressable>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { gap: SPACING_XL, padding: SPACING_LG, paddingBottom: SPACING_XXL },
  title: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  info: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, padding: SPACING_LG },
  field: { gap: SPACING_SM },
  label: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL, textTransform: 'uppercase' },
  input: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: FONT_SIZE_BODY,
  },
  inputError: { borderColor: COLORS.danger },
  notes: { minHeight: NOTES_MIN_HEIGHT, paddingVertical: SPACING_MD },
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
  preview: {
    gap: SPACING_SM,
    padding: SPACING_MD,
    borderRadius: RADIUS_LG,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  play: {
    minHeight: PREVIEW_BUTTON_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_LG,
    borderWidth: BORDER_THICK,
    borderColor: COLORS.primary,
  },
  playing: { backgroundColor: COLORS.primary },
  playText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_LARGE, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: SPACING_MD },
  primary: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_MD,
    backgroundColor: COLORS.primary,
  },
  primaryText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  secondary: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
  },
  secondaryText: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
  danger: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.danger,
  },
  dangerText: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
})

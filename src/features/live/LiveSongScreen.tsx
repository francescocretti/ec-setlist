import { type ReactElement, useEffect, useMemo } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import type { Song } from '../brani/brani.types'
import { BeatDots } from '../metronomo/BeatDots'
import type { MetronomePort } from '../metronomo/metronomePort'
import type { ClickPattern } from '../metronomo/metronomo.types'
import { useClickSession } from '../metronomo/useClickSession'
import {
  BORDER_THICK,
  BORDER_THIN,
  OPACITY_DISABLED,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  SPACING_XS,
  STAGE_COLORS,
  STAGE_FONT_SIZE_COMMAND,
  STAGE_FONT_SIZE_LABEL,
  STAGE_FONT_SIZE_NEXT,
  STAGE_FONT_SIZE_NOTES,
  STAGE_FONT_SIZE_TEMPO,
  STAGE_FONT_SIZE_TITLE,
  STAGE_TOUCH_TARGET,
  STAGE_ACCENT_BAR,
} from '../../theme/theme.constants'
import { isLast, liveClick, progressLabel, stageTempo, upNext } from './live'
import { MIN_FONT_SCALE, STAGE_DOT_SCALE, TITLE_LINES } from './live.constants'
import type { LiveSetlist } from './live.types'
import { useSwipe } from './swipe'

type Props = {
  setlist: LiveSetlist
  /** RF-37: the click starts as soon as the song opens. */
  autoStartClick: boolean
  position: number
  metronome: MetronomePort
  onMove: (position: number) => void
  onShowSetlist: () => void
}

// A song without a click still needs a pattern for the session hook; it
// never plays (RF-36).
const NO_PATTERN: ClickPattern = { pulsesPerMinute: 1, accents: [] }

const NOTICES = {
  interrupted: 'Cuffia scollegata: click fermato.',
  failed: 'Il click non è partito. Riprova.',
  error: 'Errore audio: click fermato.',
  rejected: 'Errore audio: click fermato.',
} as const

type SongClickProps = { song: Song, metronome: MetronomePort, autoStart: boolean }

/**
 * RF-30..RF-37: the one click button of a song, its dots and notices. Each
 * song mounts its own: with `autoStart` the click starts when it mounts, and
 * the button stops it and starts it again.
 */
const SongClick = ({ song, metronome, autoStart }: SongClickProps): ReactElement => {
  // The song of a Live never changes (RF-00): one click, and one start.
  const click = useMemo(() => liveClick(song), [song])
  const session = useClickSession(metronome, click?.pattern ?? NO_PATTERN)
  const { play } = session
  useEffect(() => {
    if (autoStart && click !== null) {
      play(click.pattern, click.bars)
    }
  }, [autoStart, click, play])
  if (click === null) {
    return <View />
  }
  const { status } = session
  const playing = status === 'playing'
  const notice = status === 'idle' || status === 'playing' ? null : NOTICES[status]
  return (
    <View style={styles.click}>
      <BeatDots
        accents={session.beat?.pattern.accents ?? click.pattern.accents}
        beat={session.beat}
        scale={STAGE_DOT_SCALE}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? 'Ferma il click' : `Avvia il ${click.label}`}
        onPress={() => {
          if (playing) {
            session.stop()
          } else {
            session.play(click.pattern, click.bars)
          }
        }}
        style={[styles.command, playing && styles.playing]}
      >
        <Text style={styles.commandText}>{playing ? '■ FERMA' : `▶ ${click.label}`}</Text>
      </Pressable>
      {notice !== null && (
        <Text accessibilityLiveRegion="assertive" style={styles.notice}>{notice}</Text>
      )}
    </View>
  )
}

/**
 * RF-24..RF-27: the current song large, what comes next, Avanti. Swipe left
 * for the next item, right for the previous one (decision 2026-12-06: no
 * button for it). Each item is its own view: leaving it stops the click.
 */
export const LiveSongScreen = (
  { setlist, autoStartClick, position, metronome, onMove, onShowSetlist }: Props,
): ReactElement => {
  const item = setlist.items[position]
  const last = isLast(setlist, position)
  const first = position === 0
  const next = () => {
    if (!last) {
      onMove(position + 1)
    }
  }
  const previous = () => {
    if (!first) {
      onMove(position - 1)
    }
  }
  const swipe = useSwipe(next, previous)

  const actions = [
    ...(first ? [] : [{ name: 'previous', label: 'Brano precedente' }]),
    ...(last ? [] : [{ name: 'next', label: 'Brano successivo' }]),
  ]

  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Torna alla scaletta"
          onPress={onShowSetlist}
          style={styles.back}
        >
          <Text style={styles.backText}>‹ Scaletta</Text>
        </Pressable>
        <Text numberOfLines={1} style={styles.name}>{setlist.name}</Text>
        <Text style={styles.progress}>{progressLabel(setlist, position)}</Text>
      </View>

      <View {...swipe.panHandlers} style={styles.stage}>
        <Text
          accessibilityRole="header"
          accessibilityActions={actions}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'next') {
              next()
            } else {
              previous()
            }
          }}
          adjustsFontSizeToFit
          minimumFontScale={MIN_FONT_SCALE}
          numberOfLines={item?.kind === 'separator' ? 1 : TITLE_LINES}
          style={[styles.title, item?.kind === 'separator' && styles.separator]}
        >
          {item?.kind === 'song' ? item.song.title : item?.label}
        </Text>
        {item?.kind === 'song' && (
          <>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={MIN_FONT_SCALE}
              numberOfLines={1}
              style={styles.tempo}
            >
              {stageTempo(item.song)}
            </Text>
            {item.song.notes !== '' && (
              <ScrollView style={styles.notesBox} contentContainerStyle={styles.notesContent}>
                <Text style={styles.notes}>{item.song.notes}</Text>
              </ScrollView>
            )}
            <SongClick
              key={position}
              autoStart={autoStartClick}
              metronome={metronome}
              song={item.song}
            />
          </>
        )}
      </View>

      <View style={styles.footer}>
        <View style={styles.upNext}>
          <Text style={styles.label}>DOPO</Text>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={MIN_FONT_SCALE}
            numberOfLines={1}
            style={styles.next}
          >
            {upNext(setlist, position)}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Avanti"
          accessibilityState={{ disabled: last }}
          disabled={last}
          onPress={next}
          style={[styles.command, last && styles.disabled]}
        >
          <Text style={styles.commandText}>AVANTI ›</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: STAGE_COLORS.background,
    padding: SPACING_LG,
    gap: SPACING_MD,
  },
  bar: { flexDirection: 'row', alignItems: 'center', gap: SPACING_MD },
  back: { minHeight: STAGE_TOUCH_TARGET, justifyContent: 'center', paddingRight: SPACING_SM },
  backText: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_LABEL, fontWeight: '700' },
  name: { flex: 1, color: STAGE_COLORS.muted, fontSize: STAGE_FONT_SIZE_LABEL },
  progress: {
    color: STAGE_COLORS.text,
    fontSize: STAGE_FONT_SIZE_LABEL,
    fontVariant: ['tabular-nums'],
  },
  stage: { flex: 1, gap: SPACING_MD },
  title: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_TITLE, fontWeight: '800' },
  separator: { color: STAGE_COLORS.accent, textTransform: 'uppercase' },
  tempo: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_TEMPO, fontWeight: '700' },
  notesBox: {
    flexShrink: 1,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: STAGE_COLORS.muted,
  },
  notesContent: { padding: SPACING_MD },
  notes: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_NOTES },
  click: { gap: SPACING_SM },
  command: {
    minHeight: STAGE_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING_LG,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THICK,
    borderColor: STAGE_COLORS.commandBorder,
    backgroundColor: STAGE_COLORS.command,
  },
  playing: { borderColor: STAGE_COLORS.accent },
  commandText: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_COMMAND, fontWeight: '800' },
  notice: { color: STAGE_COLORS.warning, fontSize: STAGE_FONT_SIZE_LABEL, textAlign: 'center' },
  footer: { gap: SPACING_MD },
  // RF-24: what comes next stands out from the notes, framed and in cream.
  upNext: {
    gap: SPACING_XS,
    paddingVertical: SPACING_SM,
    paddingHorizontal: SPACING_MD,
    borderLeftWidth: STAGE_ACCENT_BAR,
    borderLeftColor: STAGE_COLORS.accent,
  },
  label: {
    color: STAGE_COLORS.accent,
    fontSize: STAGE_FONT_SIZE_LABEL,
    fontWeight: '800',
    letterSpacing: 1,
  },
  next: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_NEXT, fontWeight: '800' },
  disabled: { opacity: OPACITY_DISABLED },
})

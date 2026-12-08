import { type ReactElement, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  FONT_SIZE_TITLE,
  MIN_TOUCH_TARGET,
  OPACITY_DISABLED,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  SPACING_XL,
  SPACING_XS,
} from '../../theme/theme.constants'
import { BackLink } from '../../ui/BackLink'
import type { Song } from '../brani/brani.types'
import { findSongs } from '../brani/search'
import { tempoLine } from '../brani/songLabels'
import type { SongRepository } from '../brani/songRepository'
import { addSongs } from './setlist'
import type { SetlistRepository } from './setlistRepository'
import { useSetlistEditor } from './useSetlistEditor'

type Props = {
  setlists: SetlistRepository
  songs: SongRepository
  setlistId: number
  /** Changes when the screen comes back into view (after a new song). */
  reloadKey: number
  onNewSong: () => void
  onDone: () => void
}

/** RF-11: songs of the archive to add, with search and new songs on the fly. */
export const SongPickerScreen = (
  { setlists, songs, setlistId, reloadKey, onNewSong, onDone }: Props,
): ReactElement => {
  const { state, failure, saveItems } = useSetlistEditor(setlists, songs, setlistId, reloadKey)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const known = useRef<ReadonlySet<number> | null>(null)

  const archive = useMemo(
    () => (state.status === 'ready' ? [...state.songs.values()] : []),
    [state],
  )
  const present = useMemo(() => new Set(state.status === 'ready'
    ? state.setlist.items.flatMap((item) => (item.kind === 'song' ? [item.songId] : []))
    : []), [state])

  // A song created from here comes back already ticked.
  useEffect(() => {
    if (state.status !== 'ready') {
      return
    }
    const ids = new Set(archive.map((song) => song.id))
    const before = known.current
    known.current = ids
    if (before !== null) {
      const created = [...ids].filter((id) => !before.has(id))
      if (created.length > 0) {
        setSelected((current) => new Set([...current, ...created]))
      }
    }
  }, [archive, state.status])

  const visible = useMemo(() => findSongs(archive, query), [archive, query])

  const toggle = (id: number) => {
    setSelected((current) => {
      const next = new Set(current)
      if (!next.delete(id)) {
        next.add(id)
      }
      return next
    })
  }

  const add = async () => {
    // In the order of the archive, as the musician sees it.
    const ids = findSongs(archive, '').map((song) => song.id).filter((id) => selected.has(id))
    // Leave only once saved: the setlist reads its items when it shows again.
    if (await saveItems((items) => addSongs(items, ids))) {
      onDone()
    }
  }

  const renderSong = ({ item }: { item: Song }): ReactElement => {
    const inSetlist = present.has(item.id)
    const checked = inSetlist || selected.has(item.id)
    return (
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`${item.title}, ${tempoLine(item)}${inSetlist ? ', già in scaletta' : ''}`}
        accessibilityState={{ checked, disabled: inSetlist }}
        disabled={inSetlist}
        onPress={() => {
          toggle(item.id)
        }}
        style={[styles.row, checked && styles.checkedRow]}
      >
        <Text style={[styles.box, checked && styles.checkedBox]}>{checked ? '✓' : ''}</Text>
        <View style={styles.rowText}>
          <Text style={[styles.title, inSetlist && styles.muted]}>{item.title}</Text>
          <Text style={styles.detail}>
            {inSetlist ? `${tempoLine(item)} · già in scaletta` : tempoLine(item)}
          </Text>
        </View>
      </Pressable>
    )
  }

  if (state.status !== 'ready') {
    return (
      <View style={styles.screen}>
        <BackLink onPress={onDone} to="scaletta" />
        <Text style={styles.detail}>
          {state.status === 'loading' ? 'Carico l\'archivio…' : 'Questa scaletta non c\'è più.'}
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <BackLink onPress={onDone} to="scaletta" />
      <Text accessibilityRole="header" style={styles.heading}>Aggiungi brani</Text>
      <View style={styles.actions}>
        <TextInput
          accessibilityLabel="Cerca brano"
          autoCorrect={false}
          onChangeText={setQuery}
          placeholder="Cerca per titolo"
          placeholderTextColor={COLORS.muted}
          style={styles.search}
          value={query}
        />
        <Pressable accessibilityRole="button" onPress={onNewSong} style={styles.newSong}>
          <Text style={styles.secondaryText}>+ Nuovo brano</Text>
        </Pressable>
      </View>
      <FlatList
        contentContainerStyle={styles.list}
        data={visible}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(song) => String(song.id)}
        ListEmptyComponent={(
          <Text style={styles.empty}>
            {archive.length === 0 ? 'L\'archivio è vuoto: crea un brano nuovo.' : 'Nessun brano con questo titolo.'}
          </Text>
        )}
        renderItem={renderSong}
      />
      {failure !== null && <Text style={styles.error}>{failure}</Text>}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: selected.size === 0 }}
          disabled={selected.size === 0}
          onPress={() => {
            void add()
          }}
          style={[styles.primary, selected.size === 0 && styles.disabled]}
        >
          <Text style={styles.primaryText}>{`Aggiungi (${String(selected.size)})`}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onDone} style={styles.secondary}>
          <Text style={styles.secondaryText}>Annulla</Text>
        </Pressable>
      </View>
    </View>
  )
}

const button = {
  flex: 1,
  minHeight: MIN_TOUCH_TARGET,
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: RADIUS_MD,
} as const

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: SPACING_LG, gap: SPACING_MD },
  heading: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: SPACING_MD },
  search: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: FONT_SIZE_BODY,
  },
  list: { gap: SPACING_SM, paddingBottom: SPACING_XL },
  row: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING_MD,
    padding: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  checkedRow: { borderColor: COLORS.gold },
  box: {
    width: SPACING_XL,
    height: SPACING_XL,
    borderRadius: SPACING_XS,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.muted,
    color: COLORS.background,
    textAlign: 'center',
    fontWeight: '800',
  },
  checkedBox: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  rowText: { flex: 1, gap: SPACING_XS },
  title: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  muted: { color: COLORS.muted },
  detail: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
  empty: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, paddingVertical: SPACING_XL },
  primary: { ...button, backgroundColor: COLORS.primary },
  primaryText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  disabled: { opacity: OPACITY_DISABLED },
  secondary: { ...button, borderWidth: BORDER_THIN, borderColor: COLORS.border },
  newSong: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_MD,
    justifyContent: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
  },
  secondaryText: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
})

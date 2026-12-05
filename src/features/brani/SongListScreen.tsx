import { type ReactElement, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  FONT_SIZE_TITLE,
  MIN_TOUCH_TARGET,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  SPACING_XL,
  SPACING_XS,
} from '../../theme/theme.constants'
import { useLoaded } from '../../ui/useLoaded'
import type { Song } from './brani.types'
import { findSongs } from './search'
import { CLICK_MODE_LABELS, tempoLine } from './songLabels'
import type { SongRepository } from './songRepository'

type Props = {
  repository: SongRepository
  /** Changes when the list comes back into view, to reload the archive. */
  reloadKey: number
  onOpen: (id: number) => void
  onCreate: () => void
}

/** RF-03: the song archive in alphabetical order, with search. */
export const SongListScreen = (
  { repository, reloadKey, onOpen, onCreate }: Props,
): ReactElement => {
  const state = useLoaded(repository.list, reloadKey)
  const [query, setQuery] = useState('')
  const songs = useMemo(
    () => (state.status === 'ready' ? findSongs(state.value, query) : []),
    [state, query],
  )

  const renderSong = ({ item }: { item: Song }): ReactElement => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${tempoLine(item)}, click ${CLICK_MODE_LABELS[item.clickMode]}`}
      onPress={() => {
        onOpen(item.id)
      }}
      style={styles.row}
    >
      <View style={styles.rowText}>
        <Text style={styles.songTitle}>{item.title}</Text>
        <Text style={styles.songTempo}>{tempoLine(item)}</Text>
      </View>
      <Text style={styles.songMode}>{CLICK_MODE_LABELS[item.clickMode]}</Text>
    </Pressable>
  )

  const emptyMessage = (): string => {
    if (state.status === 'loading') {
      return 'Carico l\'archivio…'
    }
    if (state.status === 'failed') {
      return 'Non riesco a leggere l\'archivio dei brani.'
    }
    return state.value.length === 0
      ? 'Nessun brano. Tocca "+ Brano" per aggiungere il primo.'
      : 'Nessun brano con questo titolo.'
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Brani</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nuovo brano"
          onPress={onCreate}
          style={styles.add}
        >
          <Text style={styles.addText}>+ Brano</Text>
        </Pressable>
      </View>
      <TextInput
        accessibilityLabel="Cerca brano"
        autoCorrect={false}
        onChangeText={setQuery}
        placeholder="Cerca per titolo"
        placeholderTextColor={COLORS.muted}
        style={styles.search}
        value={query}
      />
      <FlatList
        contentContainerStyle={styles.list}
        data={songs}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(song) => String(song.id)}
        ListEmptyComponent={<Text style={styles.empty}>{emptyMessage()}</Text>}
        renderItem={renderSong}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: SPACING_LG, gap: SPACING_MD },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  add: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_LG,
    justifyContent: 'center',
    borderRadius: RADIUS_MD,
    backgroundColor: COLORS.primary,
  },
  addText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  search: {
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
  rowText: { flex: 1, gap: SPACING_XS },
  songTitle: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  songTempo: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
  songMode: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
  empty: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, paddingVertical: SPACING_XL },
})

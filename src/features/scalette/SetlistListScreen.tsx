import { type ReactElement, useMemo } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THIN,
  BORDER_THICK,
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
import type { SetlistSummary } from './scalette.types'
import { sortSetlists } from './setlist'
import { songCountLabel, whenAndWhere } from './setlistLabels'
import type { SetlistRepository } from './setlistRepository'

type Props = {
  repository: SetlistRepository
  /** Changes when the list comes back into view, to reload it. */
  reloadKey: number
  onOpen: (id: number) => void
  onCreate: () => void
  /** The pink "Live" button: choose a setlist for the stage (RF-20). */
  onLive: () => void
}

/** RF-14: the setlists, latest first, with date, venue and number of songs. */
export const SetlistListScreen = (
  { repository, reloadKey, onOpen, onCreate, onLive }: Props,
): ReactElement => {
  const state = useLoaded(repository.list, reloadKey)
  const setlists = useMemo(
    () => (state.status === 'ready' ? sortSetlists(state.value) : []),
    [state],
  )

  const renderSetlist = ({ item }: { item: SetlistSummary }): ReactElement => {
    const subtitle = whenAndWhere(item)
    const count = songCountLabel(item.songCount)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[item.name, subtitle, count].filter((part) => part !== '').join(', ')}
        onPress={() => {
          onOpen(item.id)
        }}
        style={styles.row}
      >
        <View style={styles.rowText}>
          <Text style={styles.name}>{item.name}</Text>
          {subtitle !== '' && <Text style={styles.detail}>{subtitle}</Text>}
        </View>
        <Text style={styles.detail}>{count}</Text>
      </Pressable>
    )
  }

  const emptyMessage = (): string => {
    if (state.status === 'loading') {
      return 'Carico le scalette…'
    }
    if (state.status === 'failed') {
      return 'Non riesco a leggere le scalette.'
    }
    return 'Nessuna scaletta. Tocca "+ Scaletta" per prepararne una.'
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>Scalette</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Vai al live"
          onPress={onLive}
          style={styles.live}
        >
          <Text style={styles.liveText}>Live</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nuova scaletta"
          onPress={onCreate}
          style={styles.add}
        >
          <Text style={styles.addText}>+ Scaletta</Text>
        </Pressable>
      </View>
      <FlatList
        contentContainerStyle={styles.list}
        data={setlists}
        keyExtractor={(setlist) => String(setlist.id)}
        ListEmptyComponent={<Text style={styles.empty}>{emptyMessage()}</Text>}
        renderItem={renderSetlist}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: SPACING_LG, gap: SPACING_MD },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING_SM },
  title: { flex: 1, color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  live: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_LG,
    justifyContent: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THICK,
    borderColor: COLORS.primary,
  },
  liveText: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  add: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_LG,
    justifyContent: 'center',
    borderRadius: RADIUS_MD,
    backgroundColor: COLORS.primary,
  },
  addText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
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
  name: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  detail: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
  empty: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, paddingVertical: SPACING_XL },
})

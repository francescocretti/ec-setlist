import { type ReactElement, useMemo, useState } from 'react'
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THIN,
  BORDER_THICK,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  MIN_TOUCH_TARGET,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  SPACING_XL,
  SPACING_XS,
} from '../../theme/theme.constants'
import { SwipeToDelete } from '../../ui/SwipeToDelete'
import { TabHeader } from '../../ui/TabHeader'
import { useLoaded } from '../../ui/useLoaded'
import type { SetlistSummary } from './scalette.types'
import { sortSetlists } from './setlist'
import { setlistRemovalMessage, songCountLabel, whenAndWhere } from './setlistLabels'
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

/**
 * RF-14, RF-16: the setlists, latest first, with date, venue and number of
 * songs; swipe to delete.
 */
export const SetlistListScreen = (
  { repository, reloadKey, onOpen, onCreate, onLive }: Props,
): ReactElement => {
  // Each deletion reads the list again, as coming back to it does.
  const [removals, setRemovals] = useState(0)
  const [failure, setFailure] = useState<string | null>(null)
  const state = useLoaded(repository.list, reloadKey + removals)
  const setlists = useMemo(
    () => (state.status === 'ready' ? sortSetlists(state.value) : []),
    [state],
  )

  const confirmRemove = (setlist: SetlistSummary) => {
    setFailure(null)
    Alert.alert('Eliminare la scaletta?', setlistRemovalMessage(setlist.name), [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Elimina',
        style: 'destructive',
        onPress: () => {
          repository.remove(setlist.id).then(
            () => {
              setRemovals((done) => done + 1)
            },
            () => {
              setFailure('Non riesco a eliminare la scaletta. Riprova.')
            },
          )
        },
      },
    ])
  }

  const renderSetlist = ({ item }: { item: SetlistSummary }): ReactElement => {
    const subtitle = whenAndWhere(item)
    const count = songCountLabel(item.songCount)
    return (
      <SwipeToDelete
        accessibilityLabel={[item.name, subtitle, count].filter((part) => part !== '').join(', ')}
        name={item.name}
        onDelete={() => {
          confirmRemove(item)
        }}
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
      </SwipeToDelete>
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
      <TabHeader title="Scalette">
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
      </TabHeader>
      {failure !== null && (
        <Text accessibilityLiveRegion="polite" style={styles.error}>{failure}</Text>
      )}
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
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
})

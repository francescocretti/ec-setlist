import { type ReactElement, useCallback } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'

import { sortSetlists } from '../scalette/setlist'
import type { SetlistRepository } from '../scalette/setlistRepository'
import { songCountLabel, whenAndWhere } from '../scalette/setlistLabels'
import {
  BORDER_THICK,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_XS,
  STAGE_COLORS,
  STAGE_FONT_SIZE_LABEL,
  STAGE_FONT_SIZE_LIST,
  STAGE_TOUCH_TARGET,
} from '../../theme/theme.constants'
import { useLoaded } from '../../ui/useLoaded'

type Props = {
  repository: SetlistRepository
  onChoose: (id: number) => void
  onCancel: () => void
}

/** RF-20: the setlists that can go on stage, the most recent first. */
export const LiveChooseScreen = ({ repository, onChoose, onCancel }: Props): ReactElement => {
  const load = useCallback(() => repository.list(), [repository])
  const state = useLoaded(load, 0)
  const playable = state.status === 'ready'
    ? sortSetlists(state.value).filter((setlist) => setlist.songCount > 0)
    : []

  const empty = (): string => {
    if (state.status === 'loading') {
      return 'Carico le scalette…'
    }
    if (state.status === 'failed') {
      return 'Non riesco a leggere le scalette.'
    }
    return 'Nessuna scaletta con brani. Preparala in Modifica.'
  }

  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <Text accessibilityRole="header" style={styles.title}>Live</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Torna a Modifica"
          onPress={onCancel}
          style={styles.cancel}
        >
          <Text style={styles.cancelText}>Annulla</Text>
        </Pressable>
      </View>
      <Text style={styles.hint}>Scegli la scaletta</Text>
      <FlatList
        contentContainerStyle={styles.list}
        data={playable}
        keyExtractor={(setlist) => String(setlist.id)}
        ListEmptyComponent={<Text style={styles.hint}>{empty()}</Text>}
        renderItem={({ item }) => {
          const details = [whenAndWhere(item), songCountLabel(item.songCount)]
            .filter((part) => part !== '')
            .join(' · ')
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${details}`}
              onPress={() => {
                onChoose(item.id)
              }}
              style={styles.row}
            >
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>{details}</Text>
            </Pressable>
          )
        }}
      />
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
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_LIST, fontWeight: '800' },
  cancel: { minHeight: STAGE_TOUCH_TARGET, justifyContent: 'center', paddingHorizontal: SPACING_MD },
  cancelText: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_LABEL },
  hint: { color: STAGE_COLORS.muted, fontSize: STAGE_FONT_SIZE_LABEL },
  list: { gap: SPACING_MD },
  row: {
    minHeight: STAGE_TOUCH_TARGET,
    justifyContent: 'center',
    gap: SPACING_XS,
    padding: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THICK,
    borderColor: STAGE_COLORS.commandBorder,
  },
  name: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_LIST, fontWeight: '700' },
  detail: { color: STAGE_COLORS.muted, fontSize: STAGE_FONT_SIZE_LABEL },
})

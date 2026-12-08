import { type ReactElement, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import ReorderableList, {
  type ReorderableListReorderEvent,
  useReorderableDrag,
} from 'react-native-reorderable-list'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  FONT_SIZE_TITLE,
  FONT_SIZE_LARGE,
  OPACITY_DISABLED,
  STAGE_TOUCH_TARGET,
  MIN_TOUCH_TARGET,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  SPACING_XL,
  SPACING_XS,
} from '../../theme/theme.constants'
import { BackLink } from '../../ui/BackLink'
import type { Song } from '../brani/brani.types'
import type { SongRepository } from '../brani/songRepository'
import type { SetlistItem } from './scalette.types'
import { SeparatorPanel } from './SeparatorPanel'
import { addSeparator, moveItem, removeAt, songNumbers } from './setlist'
import { SetlistItemRow } from './SetlistItemRow'
import { whenAndWhere } from './setlistLabels'
import type { SetlistRepository } from './setlistRepository'
import { useSetlistEditor } from './useSetlistEditor'

type Props = {
  setlists: SetlistRepository
  songs: SongRepository
  setlistId: number
  /** Changes when the screen comes back into view, to reload it. */
  reloadKey: number
  onEditDetails: () => void
  onAddSongs: () => void
  onDuplicated: (copyId: number) => void
  onDeleted: () => void
  /** Back to the list of setlists. */
  onBack: () => void
  /** RF-20: only offered when the setlist has a song. */
  onStartLive: () => void
  /** RF-40: sends the setlist and its songs as a file. */
  onShare: () => Promise<void>
}

type Row = { key: string, item: SetlistItem, index: number, number: number | null }

type CellProps = Omit<Parameters<typeof SetlistItemRow>[0], 'onDrag'>

/** A row that can start a drag: the hook only works inside the list. */
const DraggableRow = (props: CellProps): ReactElement => {
  const drag = useReorderableDrag()
  return <SetlistItemRow {...props} onDrag={drag} />
}

const keyOf = (item: SetlistItem): string =>
  item.kind === 'song' ? `song-${String(item.songId)}` : `separator-${item.label}`

/** RF-10..RF-13: the songs and separators of a setlist, in order. */
export const SetlistScreen = ({
  setlists,
  songs,
  setlistId,
  reloadKey,
  onEditDetails,
  onAddSongs,
  onDuplicated,
  onDeleted,
  onBack,
  onStartLive,
  onShare,
}: Props): ReactElement => {
  const { state, failure, saveItems } = useSetlistEditor(setlists, songs, setlistId, reloadKey)
  const [separatorOpen, setSeparatorOpen] = useState(false)
  const [actionFailure, setActionFailure] = useState<string | null>(null)

  const back = <BackLink onPress={onBack} to="scalette" />

  if (state.status !== 'ready') {
    return (
      <View style={[styles.screen, styles.content]}>
        {back}
        <Text style={styles.info}>
          {state.status === 'loading' ? 'Carico la scaletta…' : 'Questa scaletta non c\'è più.'}
        </Text>
      </View>
    )
  }

  const { setlist } = state
  const numbers = songNumbers(setlist.items)
  // Separators can repeat their label: the position keeps keys unique.
  const rows: Row[] = setlist.items.map((item, index) => ({
    key: `${keyOf(item)}-${item.kind === 'separator' ? String(index) : ''}`,
    item,
    index,
    number: numbers[index] ?? null,
  }))
  const subtitle = whenAndWhere(setlist)
  const hasSongs = setlist.items.some((item) => item.kind === 'song')

  const songOf = (item: SetlistItem): Song | undefined =>
    item.kind === 'song' ? state.songs.get(item.songId) : undefined

  const duplicate = () => {
    setlists.duplicate(setlistId).then((copy) => {
      onDuplicated(copy.id)
    }, () => {
      setActionFailure('Non riesco a duplicare la scaletta. Riprova.')
    })
  }

  const share = () => {
    setActionFailure(null)
    onShare().catch(() => {
      setActionFailure('Non riesco a condividere la scaletta. Riprova.')
    })
  }

  const confirmDelete = () => {
    Alert.alert('Eliminare la scaletta?', `"${setlist.name}" sarà eliminata. I brani restano nell'archivio.`, [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Elimina',
        style: 'destructive',
        onPress: () => {
          setlists.remove(setlistId).then(onDeleted, () => {
            setActionFailure('Non riesco a eliminare la scaletta. Riprova.')
          })
        },
      },
    ])
  }

  const header = (
    <View style={styles.header}>
      {back}
      <Text accessibilityRole="header" style={styles.title}>{setlist.name}</Text>
      {subtitle !== '' && <Text style={styles.subtitle}>{subtitle}</Text>}
      <Pressable accessibilityRole="button" onPress={onEditDetails} style={styles.link}>
        <Text style={styles.linkText}>Modifica dati</Text>
      </Pressable>
      {setlist.items.length === 0 && (
        <Text style={styles.info}>Ancora nessun brano. Aggiungili dall&apos;archivio.</Text>
      )}
    </View>
  )

  const footer = (
    <View style={styles.footer}>
      {(failure ?? actionFailure) !== null && (
        <Text style={styles.error}>{failure ?? actionFailure}</Text>
      )}
      <View style={styles.row}>
        <Pressable accessibilityRole="button" onPress={onAddSongs} style={styles.primary}>
          <Text style={styles.primaryText}>+ Aggiungi brani</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: separatorOpen }}
          onPress={() => {
            setSeparatorOpen((open) => !open)
          }}
          style={styles.secondary}
        >
          <Text style={styles.secondaryText}>+ Separatore</Text>
        </Pressable>
      </View>
      {separatorOpen && (
        <SeparatorPanel
          onAdd={(label) => {
            void saveItems((items) => addSeparator(items, label))
          }}
          onClose={() => {
            setSeparatorOpen(false)
          }}
        />
      )}
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Manda la scaletta e i suoi brani come file"
          onPress={share}
          style={styles.secondary}
        >
          <Text style={styles.secondaryText}>Condividi</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={duplicate} style={styles.secondary}>
          <Text style={styles.secondaryText}>Duplica</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" onPress={confirmDelete} style={styles.danger}>
          <Text style={styles.dangerText}>Elimina scaletta</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !hasSongs }}
        disabled={!hasSongs}
        onPress={onStartLive}
        style={[styles.live, !hasSongs && styles.disabled]}
      >
        <Text style={styles.liveText}>Avvia live</Text>
      </Pressable>
      {!hasSongs && <Text style={styles.info}>Per il live serve almeno un brano.</Text>}
    </View>
  )

  return (
    <View style={styles.screen}>
      <ReorderableList
        contentContainerStyle={styles.content}
        data={rows}
        keyExtractor={(row) => row.key}
        keyboardShouldPersistTaps="handled"
        ListFooterComponent={footer}
        ListHeaderComponent={header}
        onReorder={({ from, to }: ReorderableListReorderEvent) => {
          void saveItems((items) => moveItem(items, from, to))
        }}
        renderItem={({ item: row }) => (
          <DraggableRow
            isFirst={row.index === 0}
            isLast={row.index === rows.length - 1}
            item={row.item}
            number={row.number}
            onMove={(offset) => {
              void saveItems((items) => moveItem(items, row.index, row.index + offset))
            }}
            onRemove={() => {
              void saveItems((items) => removeAt(items, row.index))
            }}
            song={songOf(row.item)}
          />
        )}
      />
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
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING_LG, paddingBottom: SPACING_XL },
  header: { gap: SPACING_XS, marginBottom: SPACING_MD },
  title: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  subtitle: { color: COLORS.muted, fontSize: FONT_SIZE_BODY },
  link: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { color: COLORS.gold, fontSize: FONT_SIZE_BODY },
  info: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, paddingVertical: SPACING_MD },
  footer: { gap: SPACING_MD, marginTop: SPACING_SM },
  row: { flexDirection: 'row', gap: SPACING_MD },
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
  primary: { ...button, backgroundColor: COLORS.primary },
  primaryText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  secondary: { ...button, borderWidth: BORDER_THIN, borderColor: COLORS.border },
  secondaryText: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
  danger: { ...button, borderWidth: BORDER_THIN, borderColor: COLORS.danger },
  dangerText: { color: COLORS.danger, fontSize: FONT_SIZE_LABEL },
  live: { ...button, flex: 0, minHeight: STAGE_TOUCH_TARGET, backgroundColor: COLORS.primary },
  liveText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_LARGE, fontWeight: '800' },
  disabled: { opacity: OPACITY_DISABLED },
})

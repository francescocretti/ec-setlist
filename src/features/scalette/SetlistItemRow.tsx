import type { ReactElement } from 'react'
import { type AccessibilityActionEvent, Pressable, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  FONT_SIZE_LARGE,
  MIN_TOUCH_TARGET,
  RADIUS_MD,
  SPACING_SM,
  SPACING_XL,
  SPACING_XS,
} from '../../theme/theme.constants'
import type { Song } from '../brani/brani.types'
import { tempoLine } from '../brani/songLabels'
import type { SetlistItem } from './scalette.types'

type Props = {
  item: SetlistItem
  /** The song number, null for a separator. */
  number: number | null
  song: Song | undefined
  isFirst: boolean
  isLast: boolean
  /** Starts dragging from the handle. */
  onDrag: () => void
  onMove: (offset: number) => void
  onRemove: () => void
}

const MOVE_UP = -1
const MOVE_DOWN = 1

/** One line of the setlist: handle, number, title, tempo, remove (RF-12). */
export const SetlistItemRow = (
  { item, number, song, isFirst, isLast, onDrag, onMove, onRemove }: Props,
): ReactElement => {
  const title = item.kind === 'separator' ? item.label : song?.title ?? 'Brano non trovato'
  const detail = item.kind === 'song' && song !== undefined ? tempoLine(song) : ''
  const description = item.kind === 'separator'
    ? `Separatore: ${title}`
    : [`${String(number)}. ${title}`, detail].filter((part) => part !== '').join(', ')

  const actions = [
    ...isFirst ? [] : [{ name: 'moveUp', label: 'Sposta su' }],
    ...isLast ? [] : [{ name: 'moveDown', label: 'Sposta giù' }],
    { name: 'remove', label: 'Togli dalla scaletta' },
  ]

  const onAction = (event: AccessibilityActionEvent) => {
    switch (event.nativeEvent.actionName) {
      case 'moveUp':
        onMove(MOVE_UP)
        break
      case 'moveDown':
        onMove(MOVE_DOWN)
        break
      case 'remove':
        onRemove()
        break
      default:
        break
    }
  }

  return (
    <View
      accessible
      accessibilityActions={actions}
      accessibilityLabel={description}
      onAccessibilityAction={onAction}
      style={[styles.row, item.kind === 'separator' && styles.separator]}
    >
      <Pressable
        accessibilityLabel={`Trascina ${title}`}
        hitSlop={SPACING_SM}
        onLongPress={onDrag}
        delayLongPress={0}
        style={styles.handle}
      >
        <Text style={styles.handleText}>≡</Text>
      </Pressable>
      <Text style={styles.number}>{number === null ? '' : String(number)}</Text>
      <View style={styles.text}>
        <Text style={item.kind === 'separator' ? styles.separatorLabel : styles.title}>
          {title}
        </Text>
        {detail !== '' && <Text style={styles.detail}>{detail}</Text>}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Togli ${title}`}
        onPress={onRemove}
        style={styles.remove}
      >
        <Text style={styles.removeText}>✕</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING_SM,
    paddingVertical: SPACING_XS,
    paddingRight: SPACING_XS,
    marginBottom: SPACING_SM,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  separator: { backgroundColor: COLORS.goldSoft, borderColor: COLORS.gold },
  handle: {
    width: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  handleText: { color: COLORS.muted, fontSize: FONT_SIZE_LARGE },
  number: {
    minWidth: SPACING_XL,
    color: COLORS.muted,
    fontSize: FONT_SIZE_BODY,
    fontVariant: ['tabular-nums'],
  },
  text: { flex: 1, gap: SPACING_XS },
  title: { color: COLORS.text, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  separatorLabel: {
    color: COLORS.gold,
    fontSize: FONT_SIZE_BODY,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  detail: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
  remove: {
    width: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: { color: COLORS.muted, fontSize: FONT_SIZE_BODY },
})

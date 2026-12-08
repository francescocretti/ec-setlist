import { type ReactElement, useRef } from 'react'
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THICK,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  STAGE_COLORS,
  STAGE_FONT_SIZE_LABEL,
  STAGE_FONT_SIZE_LIST,
  STAGE_FONT_SIZE_TITLE,
  STAGE_TOUCH_TARGET,
} from '../../theme/theme.constants'
import { HoldToExit } from './HoldToExit'
import { stageTempo } from './live'
import type { LiveItem, LiveSetlist } from './live.types'

type Props = {
  setlist: LiveSetlist
  position: number
  onOpen: (position: number) => void
  onExit: () => void
}

const describe = (item: LiveItem): string =>
  item.kind === 'song'
    ? `${String(item.number)}. ${item.song.title}, ${stageTempo(item.song)}`
    : `Separatore: ${item.label}`

/**
 * RF-22, RF-23: the paper setlist, large. The current item is marked, the
 * ones already played are grey; a tap opens the song view there.
 */
export const LiveSetlistScreen = ({ setlist, position, onOpen, onExit }: Props): ReactElement => {
  const scroll = useRef<ScrollViewInstance>(null)
  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.name}>{setlist.name}</Text>
        <HoldToExit onExit={onExit} />
      </View>
      <ScrollView ref={scroll} contentContainerStyle={styles.list}>
        {setlist.items.map((item, index) => {
          const current = index === position
          const played = index < position
          return (
            <Pressable
              // Items are positional in the Live: the index is their identity.
              key={index}
              accessibilityRole="button"
              accessibilityLabel={describe(item)}
              accessibilityState={{ selected: current }}
              onLayout={current
                ? (event) => {
                    scroll.current?.scrollTo({ y: event.nativeEvent.layout.y, animated: false })
                  }
                : undefined}
              onPress={() => {
                onOpen(index)
              }}
              style={[styles.row, current && styles.current]}
            >
              {item.kind === 'song'
                ? (
                    <>
                      <Text style={[styles.number, played && styles.played]}>{item.number}</Text>
                      <View style={styles.texts}>
                        <Text style={[styles.title, played && styles.played]}>
                          {item.song.title}
                        </Text>
                        <Text style={styles.detail}>{stageTempo(item.song)}</Text>
                      </View>
                    </>
                  )
                : <Text style={[styles.separator, played && styles.played]}>{item.label}</Text>}
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: STAGE_COLORS.background },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING_MD,
    paddingHorizontal: SPACING_LG,
    paddingVertical: SPACING_SM,
  },
  name: { flex: 1, color: STAGE_COLORS.muted, fontSize: STAGE_FONT_SIZE_LABEL },
  list: { padding: SPACING_LG, gap: SPACING_SM },
  row: {
    minHeight: STAGE_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING_LG,
    paddingHorizontal: SPACING_MD,
    paddingVertical: SPACING_SM,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THICK,
    borderColor: 'transparent',
  },
  current: { borderColor: STAGE_COLORS.commandBorder, backgroundColor: STAGE_COLORS.command },
  number: {
    minWidth: STAGE_FONT_SIZE_TITLE,
    color: STAGE_COLORS.text,
    fontSize: STAGE_FONT_SIZE_LIST,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  texts: { flex: 1 },
  title: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_LIST, fontWeight: '700' },
  detail: { color: STAGE_COLORS.muted, fontSize: STAGE_FONT_SIZE_LABEL },
  separator: {
    flex: 1,
    color: STAGE_COLORS.accent,
    fontSize: STAGE_FONT_SIZE_LIST,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  played: { color: STAGE_COLORS.muted },
})

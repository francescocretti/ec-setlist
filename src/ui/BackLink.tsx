import type { ReactElement } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'

import { COLORS, FONT_SIZE_BODY, MIN_TOUCH_TARGET, SPACING_MD } from '../theme/theme.constants'

/** Where a back link goes: what it shows, and what TalkBack says. */
const DESTINATIONS = {
  scalette: ['Scalette', 'Torna alle scalette'],
  scaletta: ['Scaletta', 'Torna alla scaletta'],
  brani: ['Brani', 'Torna ai brani'],
  impostazioni: ['Impostazioni', 'Torna alle impostazioni'],
  indietro: ['Indietro', 'Torna indietro'],
} as const

export type BackDestination = keyof typeof DESTINATIONS

type Props = { to: BackDestination, onPress: () => void }

/** The same "‹ Scalette" link at the top of every screen of Modifica. */
export const BackLink = ({ to, onPress }: Props): ReactElement => {
  const [label, spoken] = DESTINATIONS[to]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      hitSlop={SPACING_MD}
      onPress={onPress}
      style={styles.link}
    >
      <Text style={styles.text}>{`‹ ${label}`}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  link: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', alignSelf: 'flex-start' },
  text: { color: COLORS.gold, fontSize: FONT_SIZE_BODY },
})

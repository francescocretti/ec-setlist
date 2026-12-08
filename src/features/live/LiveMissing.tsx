import type { ReactElement } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THICK,
  RADIUS_MD,
  SPACING_LG,
  STAGE_COLORS,
  STAGE_FONT_SIZE_LABEL,
  STAGE_TOUCH_TARGET,
} from '../../theme/theme.constants'

type Props = { loading: boolean, onLeave: () => void }

/** While the Live loads, or when its setlist is gone or has no songs. */
export const LiveMissing = ({ loading, onLeave }: Props): ReactElement => (
  <View style={styles.screen}>
    <Text style={styles.text}>
      {loading ? 'Preparo il live…' : 'Questa scaletta non c\'è più o non ha brani.'}
    </Text>
    {!loading && (
      <Pressable accessibilityRole="button" onPress={onLeave} style={styles.button}>
        <Text style={styles.text}>Torna a Modifica</Text>
      </Pressable>
    )}
  </View>
)

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING_LG,
    padding: SPACING_LG,
    backgroundColor: STAGE_COLORS.background,
  },
  text: { color: STAGE_COLORS.text, fontSize: STAGE_FONT_SIZE_LABEL, textAlign: 'center' },
  button: {
    minHeight: STAGE_TOUCH_TARGET,
    justifyContent: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THICK,
    borderColor: STAGE_COLORS.commandBorder,
  },
})

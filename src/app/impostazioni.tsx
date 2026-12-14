import Constants from 'expo-constants'
import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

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
} from '../theme/theme.constants'
import { DataRows } from '../features/dati/DataRows'
import { exportArchive } from '../features/dati/exportData'
import { ClickStartSetting } from '../features/impostazioni/ClickStartSetting'
import { useDependencies } from '../root/dependencies'
import { BackLink } from '../ui/BackLink'

/**
 * Route "/impostazioni": from the gear of Modifica; the Live click, data,
 * tools and the app version.
 */
const ImpostazioniRoute = (): ReactElement => {
  const { data, files, settings } = useDependencies()
  const appVersion = Constants.expoConfig?.version ?? ''
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <BackLink
          onPress={() => {
            router.back()
          }}
          to="indietro"
        />
        <Text accessibilityRole="header" style={styles.title}>Impostazioni</Text>
        <ClickStartSetting repository={settings} />
        <DataRows
          onExport={() => exportArchive({ data, files, appVersion })}
          onImport={() => {
            router.push('/importa')
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Misure del metronomo per le prove sul telefono"
          onPress={() => {
            router.push('/prova-metronomo')
          }}
          style={styles.row}
        >
          <Text style={styles.rowText}>Prova del metronomo</Text>
        </Pressable>
        <Text style={styles.version}>
          {`EC Setlist ${appVersion}`}
        </Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING_LG, gap: SPACING_MD },
  title: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  row: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  rowText: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
  version: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
})

export default ImpostazioniRoute

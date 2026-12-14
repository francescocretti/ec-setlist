import { type ReactElement, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { COLORS, FONT_SIZE_BODY, FONT_SIZE_LABEL, SPACING_SM } from '../../theme/theme.constants'
import { type Choice, ChoiceGroup } from '../../ui/ChoiceGroup'
import { useLoaded } from '../../ui/useLoaded'
import type { ClickStart } from './impostazioni.types'
import { DEFAULT_SETTINGS } from './settings'
import type { SettingsRepository } from './settingsRepository'

const CHOICES: readonly Choice<ClickStart>[] = [
  { value: 'subito', label: 'Subito' },
  { value: 'pulsante', label: 'Col pulsante' },
]

const HINTS: Record<ClickStart, string> = {
  subito: 'Parte appena si apre un brano; il pulsante lo ferma.',
  pulsante: 'Parte solo toccando il pulsante del brano.',
}

const LOAD_ONCE = 0

/** RF-38: whether the Live click starts with the song or with its button. */
export const ClickStartSetting = (
  { repository }: { repository: SettingsRepository },
): ReactElement | null => {
  const loaded = useLoaded(repository.get, LOAD_ONCE)
  const [chosen, setChosen] = useState<ClickStart | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  if (loaded.status === 'loading') {
    return null
  }
  const saved = loaded.status === 'ready' ? loaded.value : DEFAULT_SETTINGS
  const selected = chosen ?? saved.clickStart

  const choose = (clickStart: ClickStart) => {
    setProblem(null)
    setChosen(clickStart)
    repository.save({ ...saved, clickStart }).catch(() => {
      setChosen(selected)
      setProblem('Non riesco a salvare la scelta. Riprova.')
    })
  }

  return (
    <View style={styles.group}>
      <ChoiceGroup
        choices={CHOICES}
        label="Il click nel Live"
        onSelect={choose}
        selected={selected}
      />
      <Text style={styles.hint}>{HINTS[selected]}</Text>
      {problem !== null && (
        <Text accessibilityLiveRegion="polite" style={styles.error}>{problem}</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  group: { gap: SPACING_SM },
  hint: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL },
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
})

import { type ReactElement, useEffect, useState } from 'react'
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'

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
  SPACING_SM,
  SPACING_XL,
} from '../../theme/theme.constants'
import type { PickDate } from '../../ui/pickDate'
import type { Setlist, SetlistDetails, SetlistField } from './scalette.types'
import { EMPTY_DETAILS, formatDate, parseIsoDate, toIsoDate, validateDetails } from './setlist'
import type { SetlistRepository } from './setlistRepository'

type Props = {
  repository: SetlistRepository
  /** null: a new setlist. */
  setlistId: number | null
  pickDate: PickDate
  /** The saved setlist, or null when cancelled. */
  onDone: (saved: Setlist | null) => void
}

type FormStatus = 'loading' | 'ready' | 'missing' | 'saving'

const dateOf = (iso: string | null, today: Date): Date => {
  const parts = iso === null ? null : parseIsoDate(iso)
  return parts === null ? today : new Date(parts[0], parts[1] - 1, parts[2])
}

/** RF-10: name, date and venue of a setlist. */
export const SetlistDetailsScreen = (
  { repository, setlistId, pickDate, onDone }: Props,
): ReactElement => {
  const [details, setDetails] = useState<SetlistDetails>(EMPTY_DETAILS)
  const [status, setStatus] = useState<FormStatus>(setlistId === null ? 'ready' : 'loading')
  const [errors, setErrors] = useState<Partial<Record<SetlistField, string>>>({})
  const [failure, setFailure] = useState<string | null>(null)

  useEffect(() => {
    if (setlistId === null) {
      return undefined
    }
    let current = true
    repository.get(setlistId).then(
      (found) => {
        if (current) {
          if (found === null) {
            setStatus('missing')
          } else {
            setDetails({ name: found.name, date: found.date, venue: found.venue })
            setStatus('ready')
          }
        }
      },
      () => {
        if (current) {
          setStatus('missing')
        }
      },
    )
    return () => {
      current = false
    }
  }, [repository, setlistId])

  const change = (changes: Partial<SetlistDetails>) => {
    setDetails((currentDetails) => ({ ...currentDetails, ...changes }))
  }

  const chooseDate = async () => {
    const picked = await pickDate(dateOf(details.date, new Date()))
    if (picked !== null) {
      change({ date: toIsoDate(picked) })
    }
  }

  const save = async () => {
    const result = validateDetails(details)
    if (!result.ok) {
      setErrors(result.errors)
      AccessibilityInfo.announceForAccessibility('Controlla i campi segnati.')
      return
    }
    setErrors({})
    setStatus('saving')
    try {
      onDone(setlistId === null
        ? await repository.create(result.details)
        : await repository.updateDetails(setlistId, result.details))
    } catch {
      setStatus('ready')
      setFailure('Non riesco a salvare la scaletta. Riprova.')
    }
  }

  if (status === 'loading' || status === 'missing') {
    return (
      <View style={styles.screen}>
        <Text style={styles.info}>
          {status === 'loading' ? 'Carico la scaletta…' : 'Questa scaletta non c\'è più.'}
        </Text>
        {status === 'missing' && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onDone(null)
            }}
            style={styles.secondary}
          >
            <Text style={styles.secondaryText}>Torna alle scalette</Text>
          </Pressable>
        )}
      </View>
    )
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      style={styles.screen}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {setlistId === null ? 'Nuova scaletta' : 'Dati della scaletta'}
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>Nome</Text>
        <TextInput
          accessibilityLabel="Nome"
          onChangeText={(name) => {
            change({ name })
          }}
          placeholder="Es. Bologna – Covo"
          placeholderTextColor={COLORS.muted}
          style={[styles.input, errors.name !== undefined && styles.inputError]}
          value={details.name}
        />
        {errors.name !== undefined && <Text style={styles.error}>{errors.name}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Data</Text>
        <View style={styles.row}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={details.date === null
              ? 'Scegli la data'
              : `Data: ${formatDate(details.date)}. Cambia`}
            onPress={() => {
              void chooseDate()
            }}
            style={[styles.input, styles.dateButton]}
          >
            <Text style={details.date === null ? styles.placeholder : styles.value}>
              {details.date === null ? 'Nessuna data' : formatDate(details.date)}
            </Text>
          </Pressable>
          {details.date !== null && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Togli la data"
              onPress={() => {
                change({ date: null })
              }}
              style={styles.clear}
            >
              <Text style={styles.secondaryText}>Togli</Text>
            </Pressable>
          )}
        </View>
        {errors.date !== undefined && <Text style={styles.error}>{errors.date}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Luogo</Text>
        <TextInput
          accessibilityLabel="Luogo"
          onChangeText={(venue) => {
            change({ venue })
          }}
          placeholder="Facoltativo"
          placeholderTextColor={COLORS.muted}
          style={[styles.input, errors.venue !== undefined && styles.inputError]}
          value={details.venue}
        />
        {errors.venue !== undefined && <Text style={styles.error}>{errors.venue}</Text>}
      </View>

      {failure !== null && <Text style={styles.error}>{failure}</Text>}

      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: status === 'saving' }}
          disabled={status === 'saving'}
          onPress={() => {
            void save()
          }}
          style={styles.primary}
        >
          <Text style={styles.primaryText}>{setlistId === null ? 'Crea' : 'Salva'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onDone(null)
          }}
          style={styles.secondary}
        >
          <Text style={styles.secondaryText}>Annulla</Text>
        </Pressable>
      </View>
    </ScrollView>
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
  content: { gap: SPACING_XL, padding: SPACING_LG },
  title: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  info: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, padding: SPACING_LG },
  field: { gap: SPACING_SM },
  label: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL, textTransform: 'uppercase' },
  row: { flexDirection: 'row', gap: SPACING_MD },
  input: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: FONT_SIZE_BODY,
  },
  inputError: { borderColor: COLORS.danger },
  dateButton: { flex: 1, justifyContent: 'center' },
  value: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
  placeholder: { color: COLORS.muted, fontSize: FONT_SIZE_BODY },
  clear: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: SPACING_LG,
    justifyContent: 'center',
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
  },
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
  primary: { ...button, backgroundColor: COLORS.primary },
  primaryText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  secondary: { ...button, borderWidth: BORDER_THIN, borderColor: COLORS.border },
  secondaryText: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
})

import { type ReactElement, useEffect, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import {
  BORDER_THIN,
  COLORS,
  FONT_SIZE_BODY,
  FONT_SIZE_LABEL,
  FONT_SIZE_TITLE,
  MIN_TOUCH_TARGET,
  OPACITY_DISABLED,
  RADIUS_MD,
  SPACING_LG,
  SPACING_MD,
  SPACING_SM,
  SPACING_XS,
} from '../../theme/theme.constants'
import { type BackDestination, BackLink } from '../../ui/BackLink'
import { ChoiceGroup } from '../../ui/ChoiceGroup'
import { MAX_FILE_BYTES } from './dati.constants'
import type { DataTransferRepository } from './dataTransferRepository'
import type { DataSnapshot, ImportMode, Transfer } from './dati.types'
import type { FilePort, PickedFile } from './filePort'
import { type ImportPlan, isEmptyTransfer, planImport } from './importPlan'
import { readTransfer, TOO_LARGE } from './readTransfer'

type Props = {
  data: DataTransferRepository
  files: FilePort
  /** After the import: the data changed. */
  onDone: () => void
  /** Back without importing. */
  onCancel: () => void
  /** Opened by "Condividi con EC Setlist": starts from the shared file. */
  received?: boolean
  /** Where the back link goes: settings, or the setlists after a shared file. */
  backTo?: BackDestination
}

type State
  = | { step: 'choose', problem: string | null }
    | { step: 'reading' }
    | {
      step: 'preview'
      transfer: Transfer
      snapshot: DataSnapshot
      mode: ImportMode
      problem: string | null
    }
    | { step: 'importing' }
    | { step: 'done', summary: string }

const MODES = [
  { value: 'unisci' as const, label: 'Unisci ai miei' },
  { value: 'sostituisci' as const, label: 'Sostituisci tutto' },
]

const count = (amount: number, one: string, many: string) =>
  `${String(amount)} ${amount === 1 ? one : many}`

const songs = (amount: number) => count(amount, 'brano', 'brani')
const setlistsCount = (amount: number) => count(amount, 'scaletta', 'scalette')

const summaryOf = (plan: ImportPlan): string => {
  const parts = [
    `${songs(plan.newSongs.length)} ${plan.newSongs.length === 1 ? 'nuovo' : 'nuovi'}`,
    ...(plan.updates.length > 0
      ? [`${songs(plan.updates.length)} ${plan.updates.length === 1 ? 'aggiornato' : 'aggiornati'}`]
      : []),
    setlistsCount(plan.setlists.length),
  ]
  return `Importati: ${parts.join(', ')}.`
}

const Section = ({ title, lines }: { title: string, lines: string[] }): ReactElement | null => {
  if (lines.length === 0) {
    return null
  }
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {`${title} (${String(lines.length)})`}
      </Text>
      {lines.map((line, index) => (
        // Titles can repeat in a file: the position keeps keys unique.
        <Text key={`${String(index)}-${line}`} style={styles.line}>{line}</Text>
      ))}
    </View>
  )
}

const MergePreview = ({ plan }: { plan: ImportPlan }): ReactElement => (
  <>
    <Section lines={plan.newSongs.map(({ title }) => title)} title="Brani nuovi" />
    <Section
      lines={plan.updates.map(({ song, changes }) => `${song.title}: ${changes.join(', ')}`)}
      title="Brani che cambiano"
    />
    {plan.unchanged > 0 && (
      <Text style={styles.info}>
        {`${songs(plan.unchanged)} del file ${plan.unchanged === 1 ? 'c\'è' : 'ci sono'} già, uguali.`}
      </Text>
    )}
    <Section
      lines={plan.setlists.filter(({ replaces }) => !replaces).map(({ name }) => name)}
      title="Scalette nuove"
    />
    <Section
      lines={plan.setlists.filter(({ replaces }) => replaces).map(({ name }) => name)}
      title="Scalette sostituite"
    />
    {plan.updates.length + plan.unchanged > 0 && (
      <Text style={styles.info}>Le note dei brani che hai già restano le tue.</Text>
    )}
  </>
)

const ReplacePreview = ({ plan }: { plan: ImportPlan }): ReactElement => {
  const gone = `${songs(plan.removedSongCount)} e ${setlistsCount(plan.removedSetlistIds.length)}`
  const coming = `${songs(plan.newSongs.length)} e ${setlistsCount(plan.setlists.length)}`
  return (
    <Text style={styles.warning}>
      {`Cancella dal telefono ${gone} e mette ${coming} del file.`}
    </Text>
  )
}

/** Reads a file: its preview, or the choice again with what is wrong with it. */
const readPicked = async (
  source: () => Promise<PickedFile | null>,
  data: DataTransferRepository,
): Promise<State> => {
  try {
    const picked = await source()
    if (picked === null) {
      return { step: 'choose', problem: null }
    }
    if (picked.size !== null && picked.size > MAX_FILE_BYTES) {
      return { step: 'choose', problem: TOO_LARGE }
    }
    const result = readTransfer(await picked.read())
    if (!result.ok) {
      return { step: 'choose', problem: result.message }
    }
    const snapshot = await data.snapshot()
    return { step: 'preview', transfer: result.transfer, snapshot, mode: 'unisci', problem: null }
  } catch {
    return { step: 'choose', problem: 'Non riesco a leggere il file. Riprova.' }
  }
}

/** RF-41: picks a file, shows what it changes, imports it after confirmation. */
export const ImportScreen = ({
  data,
  files,
  onDone,
  onCancel,
  received = false,
  backTo = 'impostazioni',
}: Props): ReactElement => {
  const [state, setState] = useState<State>(
    received ? { step: 'reading' } : { step: 'choose', problem: null },
  )

  useEffect(() => {
    if (!received) {
      return undefined
    }
    let mounted = true
    void readPicked(files.received, data).then((next) => {
      if (mounted) {
        setState(next)
      }
    })
    return () => {
      mounted = false
    }
  }, [received, files, data])

  const apply = async (plan: ImportPlan, preview: State & { step: 'preview' }) => {
    setState({ step: 'importing' })
    try {
      await data.apply(plan)
      setState({ step: 'done', summary: summaryOf(plan) })
    } catch {
      setState({
        ...preview,
        problem: 'Non riesco a importare: i dati sono rimasti come prima. Riprova.',
      })
    }
  }

  const confirm = (plan: ImportPlan, preview: State & { step: 'preview' }) => {
    if (plan.mode === 'unisci') {
      void apply(plan, preview)
      return
    }
    Alert.alert(
      'Sostituire tutti i dati?',
      'I brani e le scalette del telefono vengono cancellati. Non si può annullare.',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Sostituisci',
          style: 'destructive',
          onPress: () => {
            void apply(plan, preview)
          },
        },
      ],
    )
  }

  const body = (): ReactElement => {
    switch (state.step) {
      case 'choose':
      case 'reading': {
        const reading = state.step === 'reading'
        return (
          <>
            <Text style={styles.info}>
              Scegli un file di EC Setlist: una scaletta mandata da un socio o una copia di
              tutti i dati. Prima di cambiare qualcosa vedrai cosa contiene.
            </Text>
            {state.step === 'choose' && state.problem !== null && (
              <Text style={styles.error}>{state.problem}</Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: reading }}
              disabled={reading}
              onPress={() => {
                setState({ step: 'reading' })
                void readPicked(files.pick, data).then(setState)
              }}
              style={[styles.primary, reading && styles.disabled]}
            >
              <Text style={styles.primaryText}>{reading ? 'Leggo il file…' : 'Scegli il file'}</Text>
            </Pressable>
          </>
        )
      }
      case 'preview': {
        const plan = planImport(state.snapshot, state.transfer, state.mode)
        const empty = isEmptyTransfer(state.transfer)
        return (
          <>
            <ChoiceGroup
              choices={MODES}
              label="Come importare"
              onSelect={(mode) => {
                setState({ ...state, mode, problem: null })
              }}
              selected={state.mode}
            />
            {empty && (
              <Text style={styles.info}>Il file è vuoto: non c&apos;è niente da importare.</Text>
            )}
            {!empty && state.mode === 'unisci' && <MergePreview plan={plan} />}
            {!empty && state.mode === 'sostituisci' && <ReplacePreview plan={plan} />}
            {state.problem !== null && <Text style={styles.error}>{state.problem}</Text>}
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: empty }}
                disabled={empty}
                onPress={() => {
                  confirm(plan, state)
                }}
                style={[styles.primary, styles.grow, empty && styles.disabled]}
              >
                <Text style={styles.primaryText}>Importa</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onCancel}
                style={[styles.secondary, styles.grow]}
              >
                <Text style={styles.secondaryText}>Annulla</Text>
              </Pressable>
            </View>
          </>
        )
      }
      case 'importing':
        return <Text style={styles.info}>Importo…</Text>
      case 'done':
        return (
          <>
            <Text style={styles.success}>{state.summary}</Text>
            <Pressable accessibilityRole="button" onPress={onDone} style={styles.primary}>
              <Text style={styles.primaryText}>Fine</Text>
            </Pressable>
          </>
        )
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <BackLink onPress={state.step === 'done' ? onDone : onCancel} to={backTo} />
      <Text accessibilityRole="header" style={styles.title}>Importa</Text>
      {body()}
    </ScrollView>
  )
}

const button = {
  minHeight: MIN_TOUCH_TARGET,
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: RADIUS_MD,
  paddingHorizontal: SPACING_MD,
} as const

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING_LG, gap: SPACING_MD },
  title: { color: COLORS.text, fontSize: FONT_SIZE_TITLE, fontWeight: '800' },
  info: { color: COLORS.muted, fontSize: FONT_SIZE_BODY },
  error: { color: COLORS.danger, fontSize: FONT_SIZE_BODY },
  warning: { color: COLORS.gold, fontSize: FONT_SIZE_BODY },
  success: { color: COLORS.success, fontSize: FONT_SIZE_BODY },
  section: {
    gap: SPACING_XS,
    padding: SPACING_MD,
    borderRadius: RADIUS_MD,
    borderWidth: BORDER_THIN,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  sectionTitle: { color: COLORS.muted, fontSize: FONT_SIZE_LABEL, fontWeight: '700' },
  line: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
  row: { flexDirection: 'row', gap: SPACING_SM },
  grow: { flex: 1 },
  primary: { ...button, backgroundColor: COLORS.primary },
  primaryText: { color: COLORS.onPrimary, fontSize: FONT_SIZE_BODY, fontWeight: '700' },
  secondary: { ...button, borderWidth: BORDER_THIN, borderColor: COLORS.border },
  secondaryText: { color: COLORS.text, fontSize: FONT_SIZE_BODY },
  disabled: { opacity: OPACITY_DISABLED },
})

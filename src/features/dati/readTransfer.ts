import type { SongClickMode, SongDraft } from '../brani/brani.types'
import { validateSong } from '../brani/song'
import { itemsProblem, separatorLabel, validateDetails } from '../scalette/setlist'
import {
  FILE_FORMAT,
  FILE_VERSION,
  MAX_FILE_BYTES,
  MAX_FILE_ITEMS,
  MAX_FILE_SETLISTS,
  MAX_FILE_SONGS,
} from './dati.constants'
import type { ReadResult, TransferItem, TransferSetlist } from './dati.types'

const NOT_OURS = 'Non è un file di EC Setlist.'
export const TOO_LARGE = 'Il file è troppo grande per essere un file di EC Setlist.'
const NEWER = 'Il file viene da una versione più nuova di EC Setlist: aggiorna l\'app.'

/** Thrown while reading: the message says what is wrong, without the file's content. */
class Damaged extends Error {}

type Fields = Record<string, unknown>

const isFields = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const fieldsOf = (value: unknown, where: string): Fields => {
  if (!isFields(value)) {
    throw new Damaged(`${where} non è leggibile`)
  }
  return value
}

const listOf = (value: unknown, where: string, max: number): unknown[] => {
  if (!Array.isArray(value)) {
    throw new Damaged(`${where} non è leggibile`)
  }
  if (value.length > max) {
    throw new Damaged(`${where}: troppe voci`)
  }
  return value
}

const textOf = (value: unknown, where: string): string => {
  if (typeof value !== 'string') {
    throw new Damaged(`${where} non è leggibile`)
  }
  return value
}

const CLICK_MODES: readonly unknown[] = ['attacco', 'continuo', 'nessuno']

const isClickMode = (value: unknown): value is SongClickMode => CLICK_MODES.includes(value)

const readSong = (value: unknown, position: number): { ref: number, song: SongDraft } => {
  const where = `il brano n. ${String(position)}`
  const fields = fieldsOf(value, where)
  const { ref, bpm, clickMode } = fields
  if (typeof ref !== 'number' || !Number.isInteger(ref)) {
    throw new Damaged(`${where} non ha un riferimento valido`)
  }
  if (!(bpm === null || typeof bpm === 'number') || !isClickMode(clickMode)) {
    throw new Damaged(`${where} non è valido`)
  }
  const draft = {
    title: textOf(fields.title, where),
    bpm,
    metre: textOf(fields.metre, where),
    clickMode,
    notes: fields.notes === undefined ? '' : textOf(fields.notes, where),
  }
  // The metre is checked by validateSong.
  const result = validateSong(draft as SongDraft)
  if (!result.ok) {
    throw new Damaged(`${where} non è valido`)
  }
  return { ref, song: result.song }
}

const readItem = (value: unknown, where: string, indexByRef: Map<number, number>): TransferItem => {
  const fields = fieldsOf(value, where)
  if ('separator' in fields) {
    const label = separatorLabel(textOf(fields.separator, where))
    if (label === null) {
      throw new Damaged(`${where} ha un separatore non valido`)
    }
    return { kind: 'separator', label }
  }
  const index = typeof fields.song === 'number' ? indexByRef.get(fields.song) : undefined
  if (index === undefined) {
    throw new Damaged(`${where} indica un brano che non c'è`)
  }
  return { kind: 'song', song: index }
}

const readSetlist = (
  value: unknown,
  position: number,
  indexByRef: Map<number, number>,
): TransferSetlist => {
  const where = `la scaletta n. ${String(position)}`
  const fields = fieldsOf(value, where)
  const { date } = fields
  if (!(date === null || typeof date === 'string')) {
    throw new Damaged(`${where} non è valida`)
  }
  const result = validateDetails({
    name: textOf(fields.name, where),
    date,
    venue: fields.venue === undefined ? '' : textOf(fields.venue, where),
  })
  if (!result.ok) {
    throw new Damaged(`${where} non è valida`)
  }
  const items = listOf(fields.items, where, MAX_FILE_ITEMS)
    .map((item) => readItem(item, where, indexByRef))
  const asSetlistItems = items.map((item) => (item.kind === 'song'
    ? { kind: 'song' as const, songId: item.song }
    : item))
  if (itemsProblem(asSetlistItems) !== null) {
    throw new Damaged(`${where} ha un brano due volte`)
  }
  return { ...result.details, items }
}

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new Damaged('il contenuto non è leggibile')
  }
}

const readFile = (text: string): ReadResult => {
  const file = parse(text)
  if (!isFields(file) || file.format !== FILE_FORMAT) {
    return { ok: false, message: NOT_OURS }
  }
  const { version } = file
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, message: NOT_OURS }
  }
  if (version > FILE_VERSION) {
    return { ok: false, message: NEWER }
  }
  const read = listOf(file.songs, 'l\'elenco dei brani', MAX_FILE_SONGS).map(
    (song, index) => readSong(song, index + 1),
  )
  const indexByRef = new Map<number, number>()
  for (const [index, { ref }] of read.entries()) {
    if (indexByRef.has(ref)) {
      throw new Damaged('due brani hanno lo stesso riferimento')
    }
    indexByRef.set(ref, index)
  }
  const setlists = listOf(file.setlists, 'l\'elenco delle scalette', MAX_FILE_SETLISTS).map(
    (setlist, index) => readSetlist(setlist, index + 1, indexByRef),
  )
  return { ok: true, transfer: { songs: read.map(({ song }) => song), setlists } }
}

/**
 * RF-41, CORE-CONTRACT-001: a file from outside, checked whole with the same
 * rules as the forms. Nothing in it is trusted until this returns ok.
 */
export const readTransfer = (text: string): ReadResult => {
  if (text.length > MAX_FILE_BYTES) {
    return { ok: false, message: TOO_LARGE }
  }
  try {
    return readFile(text)
  } catch (error) {
    if (error instanceof Damaged) {
      return { ok: false, message: `Il file è danneggiato: ${error.message}.` }
    }
    throw error
  }
}

import type { Song, SongDraft } from '../brani/brani.types'
import { normalizeForSearch } from '../brani/search'
import { CLICK_MODE_LABELS } from '../brani/songLabels'
import type { SetlistDetails, SetlistItem } from '../scalette/scalette.types'
import type { DataSnapshot, ImportMode, Transfer, TransferSetlist } from './dati.types'

/** Where a song of the file ends up: a song already on the phone, or a new one. */
export type SongTarget
  = | { kind: 'existing', id: number }
    | { kind: 'new', index: number }

/** A song on the phone that takes tempo, metre and click from the file. */
export type SongUpdate = { id: number, song: SongDraft, changes: string[] }

/** What the import will do, shown before it is confirmed (RF-41). */
export type ImportPlan = {
  mode: ImportMode
  /** Per song of the file, in its order. */
  targets: SongTarget[]
  /** Songs to create; SongTarget.new points here. */
  newSongs: SongDraft[]
  updates: SongUpdate[]
  /** Songs of the file already on the phone and the same. */
  unchanged: number
  /** Setlists of the phone to delete before adding those of the file. */
  removedSetlistIds: number[]
  /** The setlists of the file, and whether each replaces one on the phone. */
  setlists: (TransferSetlist & { replaces: boolean })[]
  /** Sostituisci: how much of the phone goes away. */
  removedSongCount: number
}

const bpmText = (bpm: number | null) => (bpm === null ? 'senza BPM' : String(bpm))

const changesOf = (current: Song, incoming: SongDraft): string[] => [
  ...(current.bpm === incoming.bpm
    ? []
    : [`BPM ${bpmText(current.bpm)} → ${bpmText(incoming.bpm)}`]),
  ...(current.metre === incoming.metre ? [] : [`metro ${current.metre} → ${incoming.metre}`]),
  ...(current.clickMode === incoming.clickMode
    ? []
    : [`click ${CLICK_MODE_LABELS[current.clickMode]} → ${CLICK_MODE_LABELS[incoming.clickMode]}`]),
]

const setlistKey = ({ name, date }: SetlistDetails) =>
  `${normalizeForSearch(name)}\n${date ?? ''}`

const replaceAll = (snapshot: DataSnapshot, transfer: Transfer): ImportPlan => ({
  mode: 'sostituisci',
  targets: transfer.songs.map((_song, index) => ({ kind: 'new', index })),
  newSongs: transfer.songs,
  updates: [],
  unchanged: 0,
  removedSetlistIds: snapshot.setlists.map(({ id }) => id),
  setlists: transfer.setlists.map((setlist) => ({ ...setlist, replaces: false })),
  removedSongCount: snapshot.songs.length,
})

const merge = (snapshot: DataSnapshot, transfer: Transfer): ImportPlan => {
  // The oldest song wins when the phone has two with the same title.
  const byTitle = new Map<string, Song>()
  for (const song of [...snapshot.songs].sort((left, right) => left.id - right.id)) {
    const key = normalizeForSearch(song.title)
    if (!byTitle.has(key)) {
      byTitle.set(key, song)
    }
  }
  const newSongs: SongDraft[] = []
  const updates = new Map<number, SongUpdate>()
  const matched = new Set<number>()
  const targets = transfer.songs.map((incoming): SongTarget => {
    const current = byTitle.get(normalizeForSearch(incoming.title))
    if (current === undefined) {
      newSongs.push(incoming)
      return { kind: 'new', index: newSongs.length - 1 }
    }
    const changes = changesOf(current, incoming)
    if (!matched.has(current.id) && changes.length > 0) {
      const { bpm, metre, clickMode } = incoming
      const { title, notes } = current
      const song = { title, bpm, metre, clickMode, notes }
      updates.set(current.id, { id: current.id, song, changes })
    }
    matched.add(current.id)
    return { kind: 'existing', id: current.id }
  })
  const existingByKey = new Map(
    snapshot.setlists.map((setlist) => [setlistKey(setlist), setlist.id]),
  )
  const removed = new Set<number>()
  const setlists = transfer.setlists.map((setlist) => {
    const id = existingByKey.get(setlistKey(setlist))
    if (id !== undefined) {
      removed.add(id)
    }
    return { ...setlist, replaces: id !== undefined }
  })
  return {
    mode: 'unisci',
    targets,
    newSongs,
    updates: [...updates.values()],
    unchanged: matched.size - updates.size,
    removedSetlistIds: [...removed],
    setlists,
    removedSongCount: 0,
  }
}

/** RF-41: compares the file with the phone, without changing anything. */
export const planImport = (
  snapshot: DataSnapshot,
  transfer: Transfer,
  mode: ImportMode,
): ImportPlan => (mode === 'sostituisci' ? replaceAll(snapshot, transfer) : merge(snapshot, transfer))

/**
 * The items of an imported setlist with the phone's song ids. Two songs of
 * the file that became the same phone song keep only the first place.
 */
export const resolveItems = (
  setlist: TransferSetlist,
  targets: readonly SongTarget[],
  createdIds: readonly number[],
): SetlistItem[] => {
  const seen = new Set<number>()
  return setlist.items.flatMap((item): SetlistItem[] => {
    if (item.kind === 'separator') {
      return [item]
    }
    const target = targets[item.song]
    const songId = target?.kind === 'existing' ? target.id : createdIds[target?.index ?? -1]
    if (songId === undefined || seen.has(songId)) {
      return []
    }
    seen.add(songId)
    return [{ kind: 'song', songId }]
  })
}

/** Nothing to bring in: an empty file. */
export const isEmptyTransfer = (transfer: Transfer): boolean =>
  transfer.songs.length === 0 && transfer.setlists.length === 0

import type { Song, SongDraft } from '../brani/brani.types'
import type { Setlist, SetlistDetails } from '../scalette/scalette.types'

/** A line of a setlist in a file: a song by its index in `songs`, or a separator. */
export type TransferItem
  = | { kind: 'song', song: number }
    | { kind: 'separator', label: string }

export type TransferSetlist = SetlistDetails & { items: TransferItem[] }

/** What a file carries, already checked: songs and setlists without the phone's ids. */
export type Transfer = { songs: SongDraft[], setlists: TransferSetlist[] }

/** Everything on the phone, as the import compares it with a file. */
export type DataSnapshot = { songs: Song[], setlists: Setlist[] }

/** Unisci adds to the phone's data; sostituisci replaces all of it (RF-41). */
export type ImportMode = 'unisci' | 'sostituisci'

export type ReadResult
  = | { ok: true, transfer: Transfer }
    | { ok: false, message: string }

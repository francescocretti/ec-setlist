import type { Song } from '../brani/brani.types'

/** One step of the Live: a song with its number, or a separator (RF-22). */
export type LiveItem
  = | { kind: 'song', song: Song, number: number }
    | { kind: 'separator', label: string }

/** The setlist as the Live plays it, read once on the way in (RF-00). */
export type LiveSetlist = {
  id: number
  name: string
  items: LiveItem[]
  songCount: number
}

/** What survives the app being closed (RF-2A): the item being played. */
export type LiveSession = {
  setlistId: number
  /** Index of the current item, separators included. */
  position: number
}

import { normalizeForSearch } from '../brani/search'
import type { Song, SongDraft } from '../brani/brani.types'
import type { Setlist } from '../scalette/scalette.types'
import { toIsoDate } from '../scalette/setlist'
import {
  ARCHIVE_FILE_LABEL,
  FILE_FORMAT,
  FILE_NAME_PREFIX,
  FILE_VERSION,
  JSON_INDENT,
  MAX_FILE_LABEL_LENGTH,
} from './dati.constants'
import type { Transfer, TransferItem, TransferSetlist } from './dati.types'

const draftOf = ({ title, bpm, metre, clickMode, notes }: Song): SongDraft =>
  ({ title, bpm, metre, clickMode, notes })

const toTransfer = (songs: readonly Song[], setlists: readonly Setlist[]): Transfer => {
  const indexById = new Map(songs.map((song, index) => [song.id, index]))
  return {
    songs: songs.map(draftOf),
    setlists: setlists.map(({ name, date, venue, items }): TransferSetlist => ({
      name,
      date,
      venue,
      items: items.flatMap((item): TransferItem[] => {
        if (item.kind === 'separator') {
          return [item]
        }
        const index = indexById.get(item.songId)
        return index === undefined ? [] : [{ kind: 'song', song: index }]
      }),
    })),
  }
}

/** RF-40: the whole archive and every setlist. */
export const archiveTransfer = (songs: readonly Song[], setlists: readonly Setlist[]): Transfer =>
  toTransfer(songs, setlists)

/** One setlist and only the songs it plays, each once. */
export const setlistTransfer = (setlist: Setlist, songs: readonly Song[]): Transfer => {
  const played = new Set(setlist.items.flatMap((item) => (item.kind === 'song' ? [item.songId] : [])))
  return toTransfer(songs.filter((song) => played.has(song.id)), [setlist])
}

type FileItem = { song: number } | { separator: string }

/** The JSON text of the file; `ref` names a song only inside this file. */
export const writeTransfer = (
  transfer: Transfer,
  meta: { exportedAt: Date, appVersion: string },
): string => JSON.stringify({
  format: FILE_FORMAT,
  version: FILE_VERSION,
  exportedAt: meta.exportedAt.toISOString(),
  appVersion: meta.appVersion,
  songs: transfer.songs.map((song, index) => ({ ref: index + 1, ...song })),
  setlists: transfer.setlists.map(({ items, ...details }) => ({
    ...details,
    items: items.map((item): FileItem => (item.kind === 'song'
      ? { song: item.song + 1 }
      : { separator: item.label })),
  })),
}, null, JSON_INDENT)

/** "ec-setlist-torino-magazzino-sul-po-2026-12-08.json", or "-archivio-" for everything. */
export const transferFileName = (label: string | null, day: Date): string => {
  const slug = normalizeForSearch(label ?? '')
    .split(/[^a-z0-9]+/)
    .filter((part) => part !== '')
    .join('-')
    .slice(0, MAX_FILE_LABEL_LENGTH)
    .replace(/-$/, '')
  return `${FILE_NAME_PREFIX}-${slug === '' ? ARCHIVE_FILE_LABEL : slug}-${toIsoDate(day)}.json`
}

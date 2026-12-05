import type { Song, SongClickMode, SongDraft } from '../../features/brani/brani.types'
import { isMetreLabel, validateSong } from '../../features/brani/song'
import type { SongRepository } from '../../features/brani/songRepository'
import type { SqlDatabase, SqlValue } from './sqlDatabase'

type SongRow = {
  id: number
  title: string
  bpm: number | null
  metre: string
  click_mode: string
  notes: string
  created_at: number
  updated_at: number
}

const CLICK_MODES: readonly string[] = ['attacco', 'continuo', 'nessuno']

const isClickMode = (value: string): value is SongClickMode => CLICK_MODES.includes(value)

const toSong = (row: SongRow): Song => {
  if (!isMetreLabel(row.metre) || !isClickMode(row.click_mode)) {
    throw new Error(`Song ${String(row.id)} has an unknown metre or click mode`)
  }
  return {
    id: row.id,
    title: row.title,
    bpm: row.bpm,
    metre: row.metre,
    clickMode: row.click_mode,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/** CORE-CONTRACT-001: the adapter checks again what reaches the database. */
const checked = (draft: SongDraft): SongDraft => {
  const result = validateSong(draft)
  if (!result.ok) {
    throw new RangeError(`Invalid song: ${Object.keys(result.errors).join(', ')}`)
  }
  return result.song
}

const SELECT = 'SELECT id, title, bpm, metre, click_mode, notes, created_at, updated_at FROM songs'

const values = (song: SongDraft): SqlValue[] =>
  [song.title, song.bpm, song.metre, song.clickMode, song.notes]

/** STRUCT-PORT-001: the song archive on SQLite. */
export const createSqliteSongRepository = (
  db: SqlDatabase,
  now: () => number = Date.now,
): SongRepository => {
  const get = async (id: number): Promise<Song | null> => {
    const row = await db.getFirstAsync<SongRow>(`${SELECT} WHERE id = ?`, [id])
    return row === null ? null : toSong(row)
  }

  const getExisting = async (id: number): Promise<Song> => {
    const song = await get(id)
    if (song === null) {
      throw new Error(`Song ${String(id)} not found`)
    }
    return song
  }

  return {
    list: async () => (await db.getAllAsync<SongRow>(`${SELECT} ORDER BY id`, [])).map(toSong),
    get,
    create: async (draft) => {
      const time = now()
      const result = await db.runAsync(
        `INSERT INTO songs (title, bpm, metre, click_mode, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [...values(checked(draft)), time, time],
      )
      return getExisting(result.lastInsertRowId)
    },
    update: async (id, draft) => {
      const result = await db.runAsync(
        `UPDATE songs SET title = ?, bpm = ?, metre = ?, click_mode = ?, notes = ?,
         updated_at = ? WHERE id = ?`,
        [...values(checked(draft)), now(), id],
      )
      if (result.changes === 0) {
        throw new Error(`Song ${String(id)} not found`)
      }
      return getExisting(id)
    },
    remove: async (id) => {
      await db.runAsync('DELETE FROM songs WHERE id = ?', [id])
    },
  }
}

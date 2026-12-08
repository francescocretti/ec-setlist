import type { SongDraft } from '../../features/brani/brani.types'
import { validateSong } from '../../features/brani/song'
import type { DataTransferRepository } from '../../features/dati/dataTransferRepository'
import { resolveItems } from '../../features/dati/importPlan'
import type { Setlist } from '../../features/scalette/scalette.types'
import { itemsProblem, validateDetails } from '../../features/scalette/setlist'
import { createSqliteSetlistRepository } from './sqliteSetlistRepository'
import { createSqliteSongRepository } from './sqliteSongRepository'
import type { SqlDatabase } from './sqlDatabase'

/** CORE-CONTRACT-001: the adapter checks again what reaches the database. */
const checkedSong = (draft: SongDraft): SongDraft => {
  const result = validateSong(draft)
  if (!result.ok) {
    throw new RangeError(`Invalid song: ${Object.keys(result.errors).join(', ')}`)
  }
  return result.song
}

/** STRUCT-PORT-001: export and import on SQLite, each import in one transaction. */
export const createSqliteDataTransfer = (
  db: SqlDatabase,
  now: () => number = Date.now,
): DataTransferRepository => {
  const songs = createSqliteSongRepository(db)
  const setlists = createSqliteSetlistRepository(db)

  return {
    snapshot: async () => {
      const summaries = await setlists.list()
      const full = await Promise.all(summaries.map(({ id }) => setlists.get(id)))
      return {
        songs: await songs.list(),
        setlists: full.filter((setlist): setlist is Setlist => setlist !== null),
      }
    },
    apply: async (plan) => {
      const time = now()
      await db.withTransactionAsync(async () => {
        if (plan.mode === 'sostituisci') {
          await db.runAsync('DELETE FROM live_session', [])
          await db.runAsync('DELETE FROM setlists', [])
          await db.runAsync('DELETE FROM songs', [])
        }
        for (const { id, song } of plan.updates) {
          const { bpm, metre, clickMode } = checkedSong(song)
          await db.runAsync(
            'UPDATE songs SET bpm = ?, metre = ?, click_mode = ?, updated_at = ? WHERE id = ?',
            [bpm, metre, clickMode, time, id],
          )
        }
        const createdIds: number[] = []
        for (const draft of plan.newSongs) {
          const { title, bpm, metre, clickMode, notes } = checkedSong(draft)
          const result = await db.runAsync(
            `INSERT INTO songs (title, bpm, metre, click_mode, notes, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [title, bpm, metre, clickMode, notes, time, time],
          )
          createdIds.push(result.lastInsertRowId)
        }
        for (const id of plan.removedSetlistIds) {
          await db.runAsync('DELETE FROM setlists WHERE id = ?', [id])
        }
        for (const setlist of plan.setlists) {
          const details = validateDetails(setlist)
          const items = resolveItems(setlist, plan.targets, createdIds)
          if (!details.ok || itemsProblem(items) !== null) {
            throw new RangeError('Invalid setlist in the import')
          }
          const { name, date, venue } = details.details
          const { lastInsertRowId: setlistId } = await db.runAsync(
            `INSERT INTO setlists (name, date, venue, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?)`,
            [name, date, venue, time, time],
          )
          for (const [position, item] of items.entries()) {
            await db.runAsync(
              `INSERT INTO setlist_items (setlist_id, position, kind, song_id, label)
               VALUES (?, ?, ?, ?, ?)`,
              item.kind === 'song'
                ? [setlistId, position, 'song', item.songId, null]
                : [setlistId, position, 'separator', null, item.label],
            )
          }
        }
      })
    },
  }
}

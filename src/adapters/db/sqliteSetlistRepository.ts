import type {
  Setlist,
  SetlistDetails,
  SetlistItem,
  SetlistSummary,
} from '../../features/scalette/scalette.types'
import { duplicateDetails, itemsProblem, validateDetails } from '../../features/scalette/setlist'
import type { SetlistRepository } from '../../features/scalette/setlistRepository'
import type { SqlDatabase, SqlValue } from './sqlDatabase'

type SetlistRow = {
  id: number
  name: string
  date: string | null
  venue: string
  created_at: number
  updated_at: number
}

type ItemRow = { kind: string, song_id: number | null, label: string | null }

const COLUMNS = 'id, name, date, venue, created_at, updated_at'

const toItem = (row: ItemRow): SetlistItem => {
  if (row.kind === 'song' && row.song_id !== null) {
    return { kind: 'song', songId: row.song_id }
  }
  if (row.kind === 'separator' && row.label !== null) {
    return { kind: 'separator', label: row.label }
  }
  throw new Error(`Unreadable setlist item of kind ${row.kind}`)
}

const stored = (row: SetlistRow) => ({
  id: row.id,
  name: row.name,
  date: row.date,
  venue: row.venue,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

/** CORE-CONTRACT-001: the adapter checks again what reaches the database. */
const checkedDetails = (details: SetlistDetails): SetlistDetails => {
  const result = validateDetails(details)
  if (!result.ok) {
    throw new RangeError(`Invalid setlist: ${Object.keys(result.errors).join(', ')}`)
  }
  return result.details
}

const checkedItems = (items: readonly SetlistItem[]): readonly SetlistItem[] => {
  const problem = itemsProblem(items)
  if (problem !== null) {
    throw new RangeError(`Invalid setlist items: ${problem}`)
  }
  return items
}

const itemValues = (setlistId: number, item: SetlistItem, position: number): SqlValue[] =>
  item.kind === 'song'
    ? [setlistId, position, 'song', item.songId, null]
    : [setlistId, position, 'separator', null, item.label]

const INSERT_ITEM = `INSERT INTO setlist_items (setlist_id, position, kind, song_id, label)
  VALUES (?, ?, ?, ?, ?)`

/** STRUCT-PORT-001: the setlists on SQLite. */
export const createSqliteSetlistRepository = (
  db: SqlDatabase,
  now: () => number = Date.now,
): SetlistRepository => {
  const get = async (id: number): Promise<Setlist | null> => {
    const row = await db.getFirstAsync<SetlistRow>(
      `SELECT ${COLUMNS} FROM setlists WHERE id = ?`,
      [id],
    )
    if (row === null) {
      return null
    }
    const items = await db.getAllAsync<ItemRow>(
      'SELECT kind, song_id, label FROM setlist_items WHERE setlist_id = ? ORDER BY position',
      [id],
    )
    return { ...stored(row), items: items.map(toItem) }
  }

  const getExisting = async (id: number): Promise<Setlist> => {
    const setlist = await get(id)
    if (setlist === null) {
      throw new Error(`Setlist ${String(id)} not found`)
    }
    return setlist
  }

  const insert = async (details: SetlistDetails): Promise<number> => {
    const time = now()
    const { name, date, venue } = checkedDetails(details)
    const result = await db.runAsync(
      `INSERT INTO setlists (name, date, venue, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      [name, date, venue, time, time],
    )
    return result.lastInsertRowId
  }

  const touch = async (id: number): Promise<void> => {
    const result = await db.runAsync('UPDATE setlists SET updated_at = ? WHERE id = ?', [now(), id])
    if (result.changes === 0) {
      throw new Error(`Setlist ${String(id)} not found`)
    }
  }

  return {
    list: async () => {
      const rows = await db.getAllAsync<SetlistRow & { song_count: number }>(
        `SELECT ${COLUMNS}, (SELECT COUNT(*) FROM setlist_items
           WHERE setlist_id = setlists.id AND kind = 'song') AS song_count
         FROM setlists ORDER BY id`,
        [],
      )
      return rows.map((row): SetlistSummary => ({ ...stored(row), songCount: row.song_count }))
    },
    get,
    create: async (details) => getExisting(await insert(details)),
    updateDetails: async (id, details) => {
      const { name, date, venue } = checkedDetails(details)
      const result = await db.runAsync(
        'UPDATE setlists SET name = ?, date = ?, venue = ?, updated_at = ? WHERE id = ?',
        [name, date, venue, now(), id],
      )
      if (result.changes === 0) {
        throw new Error(`Setlist ${String(id)} not found`)
      }
      return getExisting(id)
    },
    setItems: async (id, items) => {
      const checked = checkedItems(items)
      await db.withTransactionAsync(async () => {
        await touch(id)
        await db.runAsync('DELETE FROM setlist_items WHERE setlist_id = ?', [id])
        for (const [position, item] of checked.entries()) {
          await db.runAsync(INSERT_ITEM, itemValues(id, item, position))
        }
      })
      return getExisting(id)
    },
    duplicate: async (id) => {
      const original = await getExisting(id)
      let copyId = 0
      await db.withTransactionAsync(async () => {
        copyId = await insert(duplicateDetails(original))
        await db.runAsync(
          `INSERT INTO setlist_items (setlist_id, position, kind, song_id, label)
           SELECT ?, position, kind, song_id, label FROM setlist_items WHERE setlist_id = ?`,
          [copyId, id],
        )
      })
      return getExisting(copyId)
    },
    remove: async (id) => {
      await db.runAsync('DELETE FROM setlists WHERE id = ?', [id])
    },
    countContaining: async (songId) => {
      const row = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(DISTINCT setlist_id) AS count FROM setlist_items WHERE song_id = ?',
        [songId],
      )
      return row?.count ?? 0
    },
  }
}

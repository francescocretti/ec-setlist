import type { LiveSession } from '../../features/live/live.types'
import type { LiveSessionRepository } from '../../features/live/liveSessionRepository'
import type { SqlDatabase } from './sqlDatabase'

type SessionRow = { setlist_id: number, position: number }

/** CORE-CONTRACT-001: only a real setlist id and a position of the list. */
const checked = (session: LiveSession): LiveSession => {
  if (!Number.isInteger(session.setlistId) || session.setlistId <= 0
    || !Number.isInteger(session.position) || session.position < 0) {
    throw new RangeError('Invalid Live session')
  }
  return session
}

/** RF-2A: the Live in progress in its one-row table. */
export const createSqliteLiveSessionRepository = (
  db: SqlDatabase,
  now: () => number = Date.now,
): LiveSessionRepository => ({
  get: async () => {
    const row = await db.getFirstAsync<SessionRow>(
      'SELECT setlist_id, position FROM live_session WHERE id = 1',
      [],
    )
    return row === null ? null : { setlistId: row.setlist_id, position: row.position }
  },
  save: async (session) => {
    const { setlistId, position } = checked(session)
    await db.runAsync(
      `INSERT INTO live_session (id, setlist_id, position, updated_at) VALUES (1, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         setlist_id = excluded.setlist_id,
         position = excluded.position,
         updated_at = excluded.updated_at`,
      [setlistId, position, now()],
    )
  },
  clear: async () => {
    await db.runAsync('DELETE FROM live_session', [])
  },
})

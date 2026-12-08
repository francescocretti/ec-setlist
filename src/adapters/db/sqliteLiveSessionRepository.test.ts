import { EMPTY_SONG } from '../../features/brani/song'
import { migrate, MIGRATIONS, schemaVersion } from './migrations'
import { createSqliteLiveSessionRepository } from './sqliteLiveSessionRepository'
import { createSqliteSetlistRepository } from './sqliteSetlistRepository'
import { createSqliteSongRepository } from './sqliteSongRepository'
import { createTestDatabase } from './test/testDatabase'

const setUp = async () => {
  const db = createTestDatabase()
  await migrate(db)
  const setlists = createSqliteSetlistRepository(db)
  const covo = await setlists.create({ name: 'Covo', date: null, venue: '' })
  const estragon = await setlists.create({ name: 'Estragon', date: null, venue: '' })
  return { db, setlists, covo, estragon, sessions: createSqliteLiveSessionRepository(db) }
}

describe('migration 3', () => {
  it('adds the Live session to a database with setlists', async () => {
    const db = createTestDatabase()
    await db.execAsync(MIGRATIONS[0] ?? '')
    await db.execAsync(MIGRATIONS[1] ?? '')
    await db.execAsync('PRAGMA user_version = 2')
    const song = await createSqliteSongRepository(db).create({ ...EMPTY_SONG, title: 'Lampi' })
    const setlist = await createSqliteSetlistRepository(db).create({ name: 'Covo', date: null, venue: '' })
    await createSqliteSetlistRepository(db).setItems(setlist.id, [{ kind: 'song', songId: song.id }])

    await migrate(db)

    expect(await schemaVersion(db)).toBe(MIGRATIONS.length)
    expect((await createSqliteSetlistRepository(db).get(setlist.id))?.items).toHaveLength(1)
    expect(await createSqliteLiveSessionRepository(db).get()).toBeNull()
  })
})

describe('createSqliteLiveSessionRepository', () => {
  it('has no Live until one is saved', async () => {
    const { sessions } = await setUp()

    expect(await sessions.get()).toBeNull()
  })

  it('keeps one Live only: the last saved', async () => {
    const { sessions, covo, estragon } = await setUp()

    await sessions.save({ setlistId: covo.id, position: 0 })
    await sessions.save({ setlistId: covo.id, position: 4 })
    expect(await sessions.get()).toEqual({ setlistId: covo.id, position: 4 })

    await sessions.save({ setlistId: estragon.id, position: 1 })
    expect(await sessions.get()).toEqual({ setlistId: estragon.id, position: 1 })
  })

  it('forgets the Live when it ends', async () => {
    const { sessions, covo } = await setUp()
    await sessions.save({ setlistId: covo.id, position: 2 })

    await sessions.clear()

    expect(await sessions.get()).toBeNull()
  })

  it('forgets the Live when its setlist is deleted', async () => {
    const { sessions, setlists, covo } = await setUp()
    await sessions.save({ setlistId: covo.id, position: 2 })

    await setlists.remove(covo.id)

    expect(await sessions.get()).toBeNull()
  })

  it.each([
    ['a setlist that does not exist', { setlistId: 99, position: 0 }],
    ['a negative position', { setlistId: 1, position: -1 }],
    ['a fractional position', { setlistId: 1, position: 1.5 }],
  ])('refuses %s', async (_name, session) => {
    const { sessions } = await setUp()

    await expect(sessions.save(session)).rejects.toThrow()
    expect(await sessions.get()).toBeNull()
  })
})

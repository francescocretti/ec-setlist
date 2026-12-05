import type { SongDraft } from '../../features/brani/brani.types'
import { EMPTY_SONG } from '../../features/brani/song'
import { migrate, MIGRATIONS, schemaVersion } from './migrations'
import { createSqliteSongRepository } from './sqliteSongRepository'
import { createTestDatabase } from './test/testDatabase'

const LAMPI: SongDraft = { ...EMPTY_SONG, title: 'Lampi', bpm: 140, notes: 'Drop D' }

const setUp = async () => {
  const db = createTestDatabase()
  await migrate(db)
  let time = 1000
  const repository = createSqliteSongRepository(db, () => {
    time += 1
    return time
  })
  return { db, repository }
}

describe('migrations', () => {
  it('builds the schema from an empty database and records its version', async () => {
    const db = createTestDatabase()
    expect(await schemaVersion(db)).toBe(0)

    await migrate(db)

    expect(await schemaVersion(db)).toBe(MIGRATIONS.length)
  })

  it('runs again without changing anything', async () => {
    const { db, repository } = await setUp()
    await repository.create(LAMPI)

    await migrate(db)

    expect(await repository.list()).toHaveLength(1)
  })

  it('refuses a database written by a newer app', async () => {
    const db = createTestDatabase()
    await db.execAsync('PRAGMA user_version = 99')

    await expect(migrate(db)).rejects.toThrow('newer than this app')
  })
})

describe('createSqliteSongRepository', () => {
  it('creates a song and reads it back', async () => {
    const { repository } = await setUp()

    const created = await repository.create({ ...LAMPI, title: '  Lampi ' })

    expect(created).toEqual({ ...LAMPI, id: 1, createdAt: 1001, updatedAt: 1001 })
    expect(await repository.get(created.id)).toEqual(created)
  })

  it('keeps a song without BPM', async () => {
    const { repository } = await setUp()

    const created = await repository.create({ ...LAMPI, bpm: null, clickMode: 'nessuno' })

    expect(created.bpm).toBeNull()
    expect(created.clickMode).toBe('nessuno')
  })

  it('updates every field and the modification time', async () => {
    const { repository } = await setUp()
    const created = await repository.create(LAMPI)

    const updated = await repository.update(created.id, {
      title: 'Lampi (lenta)', bpm: 96, metre: '6/8', clickMode: 'continuo', notes: '',
    })

    expect(updated).toEqual({
      id: created.id, title: 'Lampi (lenta)', bpm: 96, metre: '6/8', clickMode: 'continuo',
      notes: '', createdAt: 1001, updatedAt: 1002,
    })
  })

  it('removes a song', async () => {
    const { repository } = await setUp()
    const created = await repository.create(LAMPI)

    await repository.remove(created.id)

    expect(await repository.get(created.id)).toBeNull()
    expect(await repository.list()).toEqual([])
  })

  it('refuses an invalid song and an unknown id', async () => {
    const { repository } = await setUp()

    await expect(repository.create({ ...LAMPI, title: ' ' })).rejects.toThrow('Invalid song: title')
    await expect(repository.update(42, LAMPI)).rejects.toThrow('Song 42 not found')
  })

  it('refuses a row the app cannot read', async () => {
    const { db, repository } = await setUp()
    await db.runAsync(
      `INSERT INTO songs (title, bpm, metre, click_mode, notes, created_at, updated_at)
       VALUES ('Vecchio', 120, '11/16', 'attacco', '', 0, 0)`,
      [],
    )

    await expect(repository.list()).rejects.toThrow('unknown metre or click mode')
  })
})

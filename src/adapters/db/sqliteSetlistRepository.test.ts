import { EMPTY_SONG } from '../../features/brani/song'
import type { SetlistItem } from '../../features/scalette/scalette.types'
import { migrate, MIGRATIONS, schemaVersion } from './migrations'
import { createSqliteSetlistRepository } from './sqliteSetlistRepository'
import { createSqliteSongRepository } from './sqliteSongRepository'
import { createTestDatabase } from './test/testDatabase'

const COVO = { name: 'Bologna – Covo', date: '2026-12-12', venue: 'Covo Club' }

const setUp = async () => {
  const db = createTestDatabase()
  await migrate(db)
  let time = 1000
  const clock = () => {
    time += 1
    return time
  }
  const songs = createSqliteSongRepository(db, clock)
  const setlists = createSqliteSetlistRepository(db, clock)
  const lampi = await songs.create({ ...EMPTY_SONG, title: 'Lampi' })
  const zorro = await songs.create({ ...EMPTY_SONG, title: 'Zorro' })
  return { db, songs, setlists, lampi, zorro }
}

describe('migration 2', () => {
  it('adds the setlists to a database that already has songs', async () => {
    const db = createTestDatabase()
    await db.execAsync(MIGRATIONS[0] ?? '')
    await db.execAsync('PRAGMA user_version = 1')
    await createSqliteSongRepository(db).create({ ...EMPTY_SONG, title: 'Lampi' })

    await migrate(db)

    expect(await schemaVersion(db)).toBe(MIGRATIONS.length)
    expect(await createSqliteSongRepository(db).list()).toEqual([
      expect.objectContaining({ title: 'Lampi' }),
    ])
    expect(await createSqliteSetlistRepository(db).list()).toEqual([])
  })
})

describe('createSqliteSetlistRepository', () => {
  it('creates a setlist and reads it back', async () => {
    const { setlists } = await setUp()

    const created = await setlists.create({ ...COVO, name: ' Bologna – Covo ' })

    expect(created).toEqual({ ...COVO, id: 1, items: [], createdAt: 1003, updatedAt: 1003 })
    expect(await setlists.get(1)).toEqual(created)
    expect(await setlists.get(99)).toBeNull()
  })

  it('updates the details', async () => {
    const { setlists } = await setUp()
    await setlists.create(COVO)

    const updated = await setlists.updateDetails(1, { name: 'Covo', date: null, venue: '' })

    expect(updated).toEqual(expect.objectContaining({
      name: 'Covo', date: null, venue: '', updatedAt: 1004,
    }))
    await expect(setlists.updateDetails(9, COVO)).rejects.toThrow('Setlist 9 not found')
  })

  it('saves the items in order and counts only songs', async () => {
    const { setlists, lampi, zorro } = await setUp()
    await setlists.create(COVO)
    const items: SetlistItem[] = [
      { kind: 'song', songId: zorro.id },
      { kind: 'separator', label: 'Pausa' },
      { kind: 'song', songId: lampi.id },
    ]

    expect((await setlists.setItems(1, items)).items).toEqual(items)
    expect((await setlists.setItems(1, [...items].reverse())).items).toEqual([...items].reverse())
    expect(await setlists.list()).toEqual([expect.objectContaining({ id: 1, songCount: 2 })])
  })

  it('refuses invalid details and items, and keeps the old items', async () => {
    const { setlists, lampi } = await setUp()
    await setlists.create(COVO)
    const song: SetlistItem = { kind: 'song', songId: lampi.id }
    await setlists.setItems(1, [song])

    await expect(setlists.create({ ...COVO, name: ' ' })).rejects.toThrow('Invalid setlist: name')
    await expect(setlists.setItems(1, [song, song])).rejects.toThrow('twice')
    await expect(setlists.setItems(1, [{ kind: 'song', songId: 99 }])).rejects.toThrow()
    await expect(setlists.setItems(7, [])).rejects.toThrow('Setlist 7 not found')

    expect((await setlists.get(1))?.items).toEqual([song])
  })

  it('duplicates a setlist without its date', async () => {
    const { setlists, lampi } = await setUp()
    await setlists.create(COVO)
    await setlists.setItems(1, [{ kind: 'song', songId: lampi.id }, { kind: 'separator', label: 'Bis' }])

    const copy = await setlists.duplicate(1)

    expect(copy).toEqual(expect.objectContaining({
      id: 2,
      name: 'Bologna – Covo (copia)',
      date: null,
      venue: 'Covo Club',
      items: [{ kind: 'song', songId: lampi.id }, { kind: 'separator', label: 'Bis' }],
    }))
    await expect(setlists.duplicate(9)).rejects.toThrow('Setlist 9 not found')
  })

  it('removes a setlist and keeps its songs', async () => {
    const { setlists, songs, lampi } = await setUp()
    await setlists.create(COVO)
    await setlists.setItems(1, [{ kind: 'song', songId: lampi.id }])

    await setlists.remove(1)

    expect(await setlists.list()).toEqual([])
    expect(await songs.list()).toHaveLength(2)
  })

  it('counts the setlists of a song and drops the song from them when it is deleted', async () => {
    const { setlists, songs, lampi, zorro } = await setUp()
    await setlists.create(COVO)
    await setlists.create({ ...COVO, name: 'Prove' })
    await setlists.setItems(1, [{ kind: 'song', songId: lampi.id }, { kind: 'song', songId: zorro.id }])
    await setlists.setItems(2, [{ kind: 'song', songId: lampi.id }])

    expect(await setlists.countContaining(lampi.id)).toBe(2)
    await songs.remove(lampi.id)

    expect(await setlists.countContaining(lampi.id)).toBe(0)
    expect((await setlists.get(1))?.items).toEqual([{ kind: 'song', songId: zorro.id }])
    expect((await setlists.get(2))?.items).toEqual([])
  })

  it('refuses a row the app cannot read', async () => {
    const { db, setlists } = await setUp()
    await setlists.create(COVO)
    await db.execAsync('PRAGMA ignore_check_constraints = ON')
    await db.execAsync(
      'INSERT INTO setlist_items (setlist_id, position, kind) VALUES (1, 0, \'separator\')',
    )

    await expect(setlists.get(1)).rejects.toThrow('Unreadable setlist item')
  })
})

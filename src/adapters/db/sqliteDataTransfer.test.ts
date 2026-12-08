import { EMPTY_SONG } from '../../features/brani/song'
import { archiveTransfer } from '../../features/dati/transferFile'
import { planImport } from '../../features/dati/importPlan'
import { migrate } from './migrations'
import { createSqliteDataTransfer } from './sqliteDataTransfer'
import { createSqliteLiveSessionRepository } from './sqliteLiveSessionRepository'
import { createSqliteSetlistRepository } from './sqliteSetlistRepository'
import { createSqliteSongRepository } from './sqliteSongRepository'
import { createTestDatabase } from './test/testDatabase'

const setUp = async () => {
  const db = createTestDatabase()
  await migrate(db)
  const songs = createSqliteSongRepository(db)
  const setlists = createSqliteSetlistRepository(db)
  const liveSessions = createSqliteLiveSessionRepository(db)
  const lampi = await songs.create({ ...EMPTY_SONG, title: 'Lampi', bpm: 120, notes: 'mie' })
  const zorro = await songs.create({ ...EMPTY_SONG, title: 'Zorro', bpm: 96 })
  const torino = await setlists.create({ name: 'Torino', date: '2027-01-09', venue: '' })
  await setlists.setItems(torino.id, [{ kind: 'song', songId: lampi.id }, { kind: 'song', songId: zorro.id }])
  const milano = await setlists.create({ name: 'Milano', date: null, venue: '' })
  await liveSessions.save({ setlistId: milano.id, position: 0 })
  const data = createSqliteDataTransfer(db, () => 5000)
  return { db, songs, setlists, liveSessions, data, lampi, zorro, torino, milano }
}

const FILE = {
  songs: [
    { ...EMPTY_SONG, title: 'LAMPI', bpm: 132, notes: 'del file' },
    { ...EMPTY_SONG, title: 'Nuova', bpm: 100, notes: 'del file' },
  ],
  setlists: [{
    name: 'Torino',
    date: '2027-01-09',
    venue: 'Magazzino sul Po',
    items: [
      { kind: 'song' as const, song: 1 },
      { kind: 'separator' as const, label: 'Bis' },
      { kind: 'song' as const, song: 0 },
    ],
  }],
}

describe('sqliteDataTransfer', () => {
  it('reads every song and setlist with its items', async () => {
    const { data, lampi, zorro } = await setUp()

    const snapshot = await data.snapshot()

    expect(snapshot.songs.map(({ title }) => title)).toEqual(['Lampi', 'Zorro'])
    expect(snapshot.setlists.map(({ name }) => name)).toEqual(['Torino', 'Milano'])
    expect(snapshot.setlists[0]?.items).toEqual([
      { kind: 'song', songId: lampi.id },
      { kind: 'song', songId: zorro.id },
    ])
  })

  it('merges: new songs, updated tempo with my notes, the same setlist replaced', async () => {
    const { data, songs, setlists, liveSessions, lampi } = await setUp()

    await data.apply(planImport(await data.snapshot(), FILE, 'unisci'))

    const all = await songs.list()
    expect(all.map(({ title, bpm, notes }) => [title, bpm, notes])).toEqual([
      ['Lampi', 132, 'mie'],
      ['Zorro', 96, ''],
      ['Nuova', 100, 'del file'],
    ])
    expect(all[0]?.updatedAt).toBe(5000)
    const list = await setlists.list()
    expect(list.map(({ name }) => name)).toEqual(['Milano', 'Torino'])
    const torino = await setlists.get(list[1]?.id ?? 0)
    expect(torino?.venue).toBe('Magazzino sul Po')
    expect(torino?.items).toEqual([
      { kind: 'song', songId: all[2]?.id },
      { kind: 'separator', label: 'Bis' },
      { kind: 'song', songId: lampi.id },
    ])
    expect(await liveSessions.get()).not.toBeNull()
  })

  it('replaces everything, the Live included', async () => {
    const { data, songs, setlists, liveSessions } = await setUp()

    await data.apply(planImport(await data.snapshot(), FILE, 'sostituisci'))

    expect((await songs.list()).map(({ title }) => title)).toEqual(['LAMPI', 'Nuova'])
    expect((await setlists.list()).map(({ name }) => name)).toEqual(['Torino'])
    expect(await liveSessions.get()).toBeNull()
  })

  it('gives back the same data after export and replace', async () => {
    const { data } = await setUp()
    const before = await data.snapshot()

    await data.apply(planImport(before, archiveTransfer(before.songs, before.setlists), 'sostituisci'))

    const after = await data.snapshot()
    expect(archiveTransfer(after.songs, after.setlists))
      .toEqual(archiveTransfer(before.songs, before.setlists))
  })

  it('changes nothing when a step fails', async () => {
    const { data, songs, setlists } = await setUp()
    const plan = planImport(await data.snapshot(), FILE, 'sostituisci')
    const broken = { ...plan, setlists: [...plan.setlists, { ...plan.setlists[0], name: ' ', replaces: false }] } as typeof plan

    await expect(data.apply(broken)).rejects.toThrow('Invalid setlist')

    expect((await songs.list()).map(({ title }) => title)).toEqual(['Lampi', 'Zorro'])
    expect(await setlists.list()).toHaveLength(2)
  })

  it('refuses an invalid song', async () => {
    const { data, songs } = await setUp()
    const plan = planImport(await data.snapshot(), { songs: [{ ...EMPTY_SONG, title: 'X', bpm: 999 }], setlists: [] }, 'unisci')

    await expect(data.apply(plan)).rejects.toThrow('Invalid song: bpm')
    expect(await songs.list()).toHaveLength(2)
  })
})

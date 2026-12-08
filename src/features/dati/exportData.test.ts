import { EMPTY_SONG } from '../brani/song'
import { createMemorySongRepository } from '../brani/test/memorySongRepository'
import { createMemoryLiveSessionRepository } from '../live/test/memoryLiveSessionRepository'
import { createMemorySetlistRepository } from '../scalette/test/memorySetlistRepository'
import { exportArchive, exportSetlist } from './exportData'
import { readTransfer } from './readTransfer'
import { createFakeFiles } from './test/fakeFiles'
import { createMemoryDataTransfer } from './test/memoryDataTransfer'

const setUp = () => {
  const songs = createMemorySongRepository([
    { ...EMPTY_SONG, title: 'Lampi' },
    { ...EMPTY_SONG, title: 'Zorro' },
  ])
  const setlists = createMemorySetlistRepository([
    { name: 'Torino – Magazzino sul Po', date: null, venue: '', items: [{ kind: 'song', songId: 2 }] },
  ])
  const data = createMemoryDataTransfer(songs, setlists, createMemoryLiveSessionRepository())
  const fake = createFakeFiles()
  const deps = { data, files: fake.files, appVersion: '0.1.0', now: () => new Date(2026, 11, 8) }
  return { fake, deps }
}

const titlesIn = (text: string | undefined) => {
  const result = readTransfer(text ?? '')
  return result.ok ? result.transfer.songs.map(({ title }) => title) : []
}

describe('exportData', () => {
  it('shares the whole archive', async () => {
    const { fake, deps } = setUp()

    await exportArchive(deps)

    expect(fake.shared[0]?.fileName).toBe('ec-setlist-archivio-2026-12-08.json')
    expect(titlesIn(fake.shared[0]?.text)).toEqual(['Lampi', 'Zorro'])
  })

  it('shares one setlist with its songs', async () => {
    const { fake, deps } = setUp()

    await exportSetlist(1, deps)

    expect(fake.shared[0]?.fileName).toBe('ec-setlist-torino-magazzino-sul-po-2026-12-08.json')
    expect(titlesIn(fake.shared[0]?.text)).toEqual(['Zorro'])
  })

  it('refuses a setlist that is gone', async () => {
    const { fake, deps } = setUp()

    await expect(exportSetlist(9, deps)).rejects.toThrow('Setlist 9 not found')
    expect(fake.shared).toEqual([])
  })

  it('uses the current time by default', async () => {
    const { fake, deps } = setUp()

    const withoutClock = { data: deps.data, files: deps.files, appVersion: deps.appVersion }
    await exportArchive(withoutClock)
    await exportSetlist(1, withoutClock)

    expect(fake.shared).toHaveLength(2)
  })
})

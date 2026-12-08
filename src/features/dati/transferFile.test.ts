import { FILE_FORMAT, FILE_VERSION } from './dati.constants'
import { readTransfer } from './readTransfer'
import { setlist, song } from './test/datiFixtures'
import { archiveTransfer, setlistTransfer, transferFileName, writeTransfer } from './transferFile'

const SONGS = [
  song(3, 'Lampi', { bpm: 140, notes: 'Attacco io 🎸' }),
  song(5, 'Perché no', { bpm: null, metre: '6/8', clickMode: 'nessuno' }),
  song(8, 'Zorro'),
]
const TORINO = setlist(1, 'Torino – Magazzino sul Po', {
  date: '2027-01-09',
  venue: 'Magazzino sul Po',
  items: [
    { kind: 'song', songId: 8 },
    { kind: 'separator', label: 'Pausa' },
    { kind: 'song', songId: 3 },
  ],
})
const MILANO = setlist(2, 'Milano', { items: [{ kind: 'song', songId: 3 }] })
const META = { exportedAt: new Date('2026-12-08T10:00:00Z'), appVersion: '0.1.0' }

describe('archiveTransfer', () => {
  it('carries every song once and points the setlists at them', () => {
    const transfer = archiveTransfer(SONGS, [TORINO, MILANO])

    expect(transfer.songs.map(({ title }) => title)).toEqual(['Lampi', 'Perché no', 'Zorro'])
    expect(transfer.songs[0]).toEqual({
      title: 'Lampi', bpm: 140, metre: '4/4', clickMode: 'attacco', notes: 'Attacco io 🎸',
    })
    expect(transfer.setlists[0]?.items).toEqual([
      { kind: 'song', song: 2 },
      { kind: 'separator', label: 'Pausa' },
      { kind: 'song', song: 0 },
    ])
    expect(transfer.setlists[1]?.items).toEqual([{ kind: 'song', song: 0 }])
  })

  it('skips an item whose song is not in the archive', () => {
    const lost = setlist(4, 'Persa', { items: [{ kind: 'song', songId: 99 }] })

    expect(archiveTransfer(SONGS, [lost]).setlists[0]?.items).toEqual([])
  })

  it('makes an empty file from an empty phone', () => {
    expect(archiveTransfer([], [])).toEqual({ songs: [], setlists: [] })
  })
})

describe('setlistTransfer', () => {
  it('carries the setlist and only its songs', () => {
    const transfer = setlistTransfer(TORINO, SONGS)

    expect(transfer.songs.map(({ title }) => title)).toEqual(['Lampi', 'Zorro'])
    expect(transfer.setlists).toEqual([{
      name: 'Torino – Magazzino sul Po',
      date: '2027-01-09',
      venue: 'Magazzino sul Po',
      items: [
        { kind: 'song', song: 1 },
        { kind: 'separator', label: 'Pausa' },
        { kind: 'song', song: 0 },
      ],
    }])
  })
})

describe('writeTransfer', () => {
  it('writes the format, the version and refs that start from 1', () => {
    const text = writeTransfer(setlistTransfer(MILANO, SONGS), META)
    const file = JSON.parse(text) as Record<string, unknown>

    expect(file).toEqual({
      format: FILE_FORMAT,
      version: FILE_VERSION,
      exportedAt: '2026-12-08T10:00:00.000Z',
      appVersion: '0.1.0',
      songs: [{
        ref: 1, title: 'Lampi', bpm: 140, metre: '4/4', clickMode: 'attacco', notes: 'Attacco io 🎸',
      }],
      setlists: [{ name: 'Milano', date: null, venue: '', items: [{ song: 1 }] }],
    })
  })

  it('reads back exactly what it wrote', () => {
    const transfer = archiveTransfer(SONGS, [TORINO, MILANO])

    expect(readTransfer(writeTransfer(transfer, META))).toEqual({ ok: true, transfer })
  })
})

describe('transferFileName', () => {
  const day = new Date(2026, 11, 8)

  it('names the file after the setlist, without accents or symbols', () => {
    expect(transferFileName('Torino – Magazzino sul Po', day))
      .toBe('ec-setlist-torino-magazzino-sul-po-2026-12-08.json')
    expect(transferFileName('Perché? Sì!', day)).toBe('ec-setlist-perche-si-2026-12-08.json')
  })

  it('names the whole archive, or a name with nothing usable, "archivio"', () => {
    expect(transferFileName(null, day)).toBe('ec-setlist-archivio-2026-12-08.json')
    expect(transferFileName('🎸🎸', day)).toBe('ec-setlist-archivio-2026-12-08.json')
  })
})

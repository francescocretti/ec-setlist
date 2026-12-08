import type { SongDraft } from '../brani/brani.types'
import type { Transfer, TransferSetlist } from './dati.types'
import { isEmptyTransfer, planImport, resolveItems } from './importPlan'
import { setlist, song } from './test/datiFixtures'

const draft = (title: string, changes: Partial<SongDraft> = {}): SongDraft => ({
  title, bpm: 120, metre: '4/4', clickMode: 'attacco', notes: '', ...changes,
})

const PHONE = {
  songs: [
    song(4, 'Perché no', { bpm: 96, notes: 'le mie note' }),
    song(2, 'Lampi'),
    song(9, 'lampi'),
  ],
  setlists: [
    setlist(1, 'Torino – Magazzino sul Po', { date: '2027-01-09' }),
    setlist(2, 'Torino – Magazzino sul Po'),
  ],
}

const TORINO: TransferSetlist = {
  name: 'torino – magazzino sul po',
  date: '2027-01-09',
  venue: '',
  items: [{ kind: 'song', song: 0 }, { kind: 'song', song: 2 }],
}

const FILE: Transfer = {
  songs: [
    draft('PERCHE NO', { bpm: 100, metre: '6/8', clickMode: 'continuo', notes: 'note del file' }),
    draft('Lampi'),
    draft('Nuova', { notes: 'del socio' }),
  ],
  setlists: [TORINO, { ...TORINO, name: 'Milano', date: null }],
}

describe('planImport, unisci', () => {
  const plan = planImport(PHONE, FILE, 'unisci')

  it('matches songs by title, without case or accents, and keeps the oldest twin', () => {
    expect(plan.targets).toEqual([
      { kind: 'existing', id: 4 },
      { kind: 'existing', id: 2 },
      { kind: 'new', index: 0 },
    ])
    expect(plan.newSongs).toEqual([draft('Nuova', { notes: 'del socio' })])
  })

  it('takes tempo, metre and click from the file, keeping title and notes', () => {
    expect(plan.updates).toEqual([{
      id: 4,
      song: { title: 'Perché no', bpm: 100, metre: '6/8', clickMode: 'continuo', notes: 'le mie note' },
      changes: ['BPM 96 → 100', 'metro 4/4 → 6/8', 'click Attacco → Continuo'],
    }])
    expect(plan.unchanged).toBe(1)
  })

  it('replaces only the setlist with the same name and date', () => {
    expect(plan.removedSetlistIds).toEqual([1])
    expect(plan.setlists.map(({ name, replaces }) => [name, replaces])).toEqual([
      ['torino – magazzino sul po', true],
      ['Milano', false],
    ])
    expect(plan.removedSongCount).toBe(0)
  })

  it('updates a song once when the file has it twice', () => {
    const twice = planImport(PHONE, { songs: [draft('Lampi', { bpm: 90 }), draft('LAMPI', { bpm: 80 })], setlists: [] }, 'unisci')

    expect(twice.updates).toEqual([expect.objectContaining({ id: 2, changes: ['BPM 120 → 90'] })])
    expect(twice.targets).toEqual([{ kind: 'existing', id: 2 }, { kind: 'existing', id: 2 }])
  })

  it('says when a song loses or gains its BPM', () => {
    const tempo = planImport(PHONE, { songs: [draft('Lampi', { bpm: null })], setlists: [] }, 'unisci')

    expect(tempo.updates[0]?.changes).toEqual(['BPM 120 → senza BPM'])
  })
})

describe('planImport, sostituisci', () => {
  it('creates everything and removes all the phone has', () => {
    const plan = planImport(PHONE, FILE, 'sostituisci')

    expect(plan.newSongs).toEqual(FILE.songs)
    expect(plan.targets).toEqual([0, 1, 2].map((index) => ({ kind: 'new', index })))
    expect(plan.updates).toEqual([])
    expect(plan.removedSetlistIds).toEqual([1, 2])
    expect(plan.removedSongCount).toBe(3)
    expect(plan.setlists.every(({ replaces }) => !replaces)).toBe(true)
  })
})

describe('resolveItems', () => {
  it('uses the phone ids and keeps a song only once', () => {
    const items = resolveItems(
      { ...TORINO, items: [{ kind: 'song', song: 0 }, { kind: 'separator', label: 'Bis' }, { kind: 'song', song: 1 }, { kind: 'song', song: 2 }] },
      [{ kind: 'existing', id: 4 }, { kind: 'existing', id: 4 }, { kind: 'new', index: 0 }],
      [31],
    )

    expect(items).toEqual([
      { kind: 'song', songId: 4 },
      { kind: 'separator', label: 'Bis' },
      { kind: 'song', songId: 31 },
    ])
  })

  it('drops a song with no target', () => {
    expect(resolveItems(TORINO, [], [])).toEqual([])
  })
})

describe('isEmptyTransfer', () => {
  it('is true only without songs and setlists', () => {
    expect(isEmptyTransfer({ songs: [], setlists: [] })).toBe(true)
    expect(isEmptyTransfer(FILE)).toBe(false)
  })
})

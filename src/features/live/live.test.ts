import type { Song } from '../brani/brani.types'
import { EMPTY_SONG } from '../brani/song'
import type { Setlist, SetlistItem } from '../scalette/scalette.types'
import {
  clampPosition,
  isLast,
  liveClick,
  progressLabel,
  resumePoint,
  stageTempo,
  toLiveSetlist,
  upNext,
} from './live'

const song = (id: number, changes: Partial<Song> = {}): Song => ({
  ...EMPTY_SONG, title: `Brano ${String(id)}`, bpm: 120, id, createdAt: 0, updatedAt: 0, ...changes,
})

const SONGS = new Map([
  [1, song(1, { title: 'Lampi', bpm: 140 })],
  [2, song(2, { title: 'Ballata', bpm: null })],
  [3, song(3, { title: 'Zorro', metre: '6/8', clickMode: 'continuo' })],
])

const setlistOf = (items: SetlistItem[]): Setlist => ({
  id: 7, name: 'Covo', date: null, venue: '', createdAt: 0, updatedAt: 0, items,
})

const LIVE = toLiveSetlist(setlistOf([
  { kind: 'song', songId: 1 },
  { kind: 'separator', label: 'Pausa' },
  { kind: 'song', songId: 2 },
  { kind: 'song', songId: 3 },
  { kind: 'separator', label: 'Bis' },
]), SONGS)

describe('toLiveSetlist', () => {
  it('numbers only the songs and keeps the separators in place', () => {
    expect(LIVE.items.map((item) => (item.kind === 'song' ? item.number : item.label)))
      .toEqual([1, 'Pausa', 2, 3, 'Bis'])
    expect(LIVE.songCount).toBe(3)
    expect(LIVE.name).toBe('Covo')
  })

  it('leaves out a song no longer in the archive', () => {
    const live = toLiveSetlist(setlistOf([
      { kind: 'song', songId: 9 },
      { kind: 'song', songId: 1 },
    ]), SONGS)

    expect(live.items).toEqual([{ kind: 'song', song: SONGS.get(1), number: 1 }])
  })
})

describe('positions', () => {
  it.each([[-3, 0], [2, 2], [2.7, 2], [40, 4]])('keeps %p inside the setlist as %p', (from, to) => {
    expect(clampPosition(from, LIVE)).toBe(to)
  })

  it('knows the last item', () => {
    expect(isLast(LIVE, 3)).toBe(false)
    expect(isLast(LIVE, 4)).toBe(true)
  })
})

describe('progressLabel', () => {
  it('counts songs only', () => {
    expect(progressLabel(LIVE, 0)).toBe('1 / 3')
    expect(progressLabel(LIVE, 3)).toBe('3 / 3')
  })

  it('on a separator, names the song that follows', () => {
    expect(progressLabel(LIVE, 1)).toBe('prima del 2 / 3')
    expect(progressLabel(LIVE, 4)).toBe('3 / 3')
  })
})

describe('upNext', () => {
  it('names the next song with its BPM, or a separator', () => {
    expect(upNext(LIVE, 0)).toBe('Pausa')
    expect(upNext(LIVE, 1)).toBe('Ballata')
    expect(upNext(LIVE, 2)).toBe('Zorro · 120')
  })

  it('says "Fine" after the last item', () => {
    expect(upNext(LIVE, 4)).toBe('Fine')
  })
})

describe('the click on stage', () => {
  it('says the tempo, or that it is missing', () => {
    expect(stageTempo(song(1, { bpm: 140 }))).toBe('140 BPM · 4/4')
    expect(stageTempo(song(1, { bpm: null }))).toBe('BPM non impostato · 4/4')
  })

  it('plays two bars of count-in, labelled with the mode', () => {
    expect(liveClick(song(1, { bpm: 140 }))).toEqual({
      pattern: { pulsesPerMinute: 140, accents: [2, 0, 0, 0] },
      bars: 2,
      label: 'CLICK · Attacco ×2',
    })
  })

  it('plays until stopped in continuous mode', () => {
    expect(liveClick(song(3, { clickMode: 'continuo' }))).toEqual(
      expect.objectContaining({ bars: 0, label: 'CLICK · Continuo' }),
    )
  })

  it.each([
    ['without a BPM', { bpm: null }],
    ['with the click set to none', { clickMode: 'nessuno' as const }],
  ])('has no click %s', (_name, changes) => {
    expect(liveClick(song(1, changes))).toBeNull()
  })
})

describe('resumePoint', () => {
  it('names the song or the separator', () => {
    expect(resumePoint(LIVE, 2)).toBe('dal brano 2, Ballata')
    expect(resumePoint(LIVE, 1)).toBe('da "Pausa"')
    expect(resumePoint(toLiveSetlist(setlistOf([]), SONGS), 0)).toBe('dall\'inizio')
  })
})

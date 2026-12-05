import type { SetlistItem, SetlistSummary } from './scalette.types'
import {
  addSeparator,
  addSongs,
  duplicateDetails,
  EMPTY_DETAILS,
  formatDate,
  itemsProblem,
  moveItem,
  parseIsoDate,
  removeAt,
  songNumbers,
  sortSetlists,
  toIsoDate,
  validateDetails,
} from './setlist'

const song = (songId: number): SetlistItem => ({ kind: 'song', songId })
const separator = (label: string): SetlistItem => ({ kind: 'separator', label })

describe('validateDetails', () => {
  it('accepts details and trims name and venue', () => {
    expect(validateDetails({ name: ' Bologna – Covo ', date: '2026-12-12', venue: ' Covo ' }))
      .toEqual({ ok: true, details: { name: 'Bologna – Covo', date: '2026-12-12', venue: 'Covo' } })
  })

  it('accepts a setlist without date and venue', () => {
    expect(validateDetails({ ...EMPTY_DETAILS, name: 'Prove' }).ok).toBe(true)
  })

  it('requires a name', () => {
    expect(validateDetails({ ...EMPTY_DETAILS, name: '  ' }))
      .toEqual({ ok: false, errors: { name: 'Il nome è obbligatorio.' } })
  })

  it('limits name and venue', () => {
    expect(validateDetails({ name: 'x'.repeat(121), date: null, venue: 'y'.repeat(121) }))
      .toEqual({
        ok: false,
        errors: { name: 'Al massimo 120 caratteri.', venue: 'Al massimo 120 caratteri.' },
      })
  })

  it.each(['2026-02-30', '12/12/2026', '2026-13-01', ''])('rejects the date %p', (date) => {
    expect(validateDetails({ ...EMPTY_DETAILS, name: 'Prove', date }))
      .toEqual({ ok: false, errors: { date: 'Data non valida.' } })
  })
})

describe('dates', () => {
  it('parses a real day only', () => {
    expect(parseIsoDate('2028-02-29')).toEqual([2028, 2, 29])
    expect(parseIsoDate('2026-02-29')).toBeNull()
  })

  it('reads a date in Italian', () => {
    expect(formatDate('2026-12-12')).toBe('12 dicembre 2026')
    expect(formatDate('domani')).toBe('domani')
  })

  it('writes a local day as YYYY-MM-DD', () => {
    expect(toIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('items', () => {
  it('adds songs at the end, once each', () => {
    expect(addSongs([song(1)], [2, 1, 3, 2])).toEqual([song(1), song(2), song(3)])
  })

  it('adds a trimmed separator and ignores an empty one', () => {
    expect(addSeparator([song(1)], ' Bis ')).toEqual([song(1), separator('Bis')])
    expect(addSeparator([song(1)], '   ')).toEqual([song(1)])
    expect(addSeparator([], 'x'.repeat(41))).toEqual([])
  })

  it('removes one item', () => {
    expect(removeAt([song(1), separator('Pausa'), song(2)], 1)).toEqual([song(1), song(2)])
  })

  it.each([
    [0, 2, [2, 3, 1]],
    [2, 0, [3, 1, 2]],
    [1, 1, [1, 2, 3]],
    [0, -1, [1, 2, 3]],
    [2, 9, [1, 2, 3]],
    [7, 0, [1, 2, 3]],
  ])('moves item %p to %p', (from, to, expected) => {
    expect(moveItem([song(1), song(2), song(3)], from, to)).toEqual(expected.map(song))
  })

  it('numbers the songs and skips separators', () => {
    expect(songNumbers([song(4), separator('Pausa'), song(7), song(9)])).toEqual([1, null, 2, 3])
  })

  it('finds what cannot be saved', () => {
    expect(itemsProblem([song(1), separator('Pausa'), song(2)])).toBeNull()
    expect(itemsProblem([song(1), song(1)])).toBe('song 1 twice')
    expect(itemsProblem([separator(' ')])).toBe('separator label')
    expect(itemsProblem([separator(' Bis')])).toBe('separator label')
  })
})

describe('duplicateDetails', () => {
  it('keeps name and venue, drops the date', () => {
    expect(duplicateDetails({ name: 'Covo', date: '2026-12-12', venue: 'Bologna' }))
      .toEqual({ name: 'Covo (copia)', date: null, venue: 'Bologna' })
  })

  it('keeps the name within the limit', () => {
    expect(duplicateDetails({ name: 'x'.repeat(120), date: null, venue: '' }).name)
      .toHaveLength(120)
  })
})

describe('sortSetlists', () => {
  const summary = (id: number, date: string | null, createdAt: number): SetlistSummary =>
    ({ id, name: String(id), date, venue: '', createdAt, updatedAt: createdAt, songCount: 0 })

  it('puts the latest date first and undated setlists last, newest first', () => {
    const sorted = sortSetlists([
      summary(1, null, 10),
      summary(2, '2026-11-01', 1),
      summary(3, null, 20),
      summary(4, '2026-12-12', 2),
      summary(5, '2026-12-12', 3),
    ])
    expect(sorted.map((setlist) => setlist.id)).toEqual([5, 4, 2, 3, 1])
  })
})

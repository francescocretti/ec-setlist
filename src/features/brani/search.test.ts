import { findSongs, normalizeForSearch } from './search'
import { EMPTY_SONG } from './song'
import type { Song } from './brani.types'

const song = (id: number, title: string): Song =>
  ({ ...EMPTY_SONG, id, title, createdAt: 0, updatedAt: 0 })

describe('findSongs', () => {
  const songs = [song(1, 'zorro'), song(2, 'Perché no'), song(3, 'Lampi'), song(4, 'àncora')]

  it('sorts by title in Italian order, ignoring case and accents', () => {
    expect(findSongs(songs, '').map((item) => item.title))
      .toEqual(['àncora', 'Lampi', 'Perché no', 'zorro'])
  })

  it('finds a title without caring about case or accents', () => {
    expect(findSongs(songs, 'PERCHE').map((item) => item.id)).toEqual([2])
    expect(findSongs(songs, 'anc').map((item) => item.id)).toEqual([4])
  })

  it('normalizes text for the search', () => {
    expect(normalizeForSearch('  Città ')).toBe('citta')
  })
})

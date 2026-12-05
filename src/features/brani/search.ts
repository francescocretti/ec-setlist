import type { Song } from './brani.types'

const COMBINING_MARKS = /\p{M}/gu

/** Lower case without accents: "Perché" and "perche" match. */
export const normalizeForSearch = (text: string): string =>
  text.normalize('NFD').replace(COMBINING_MARKS, '').toLocaleLowerCase('it').trim()

const byTitle = new Intl.Collator('it', { sensitivity: 'base', numeric: true })

/** RF-03: songs in alphabetical order, filtered by title. */
export const findSongs = (songs: readonly Song[], query: string): Song[] => {
  const wanted = normalizeForSearch(query)
  return songs
    .filter((song) => normalizeForSearch(song.title).includes(wanted))
    .sort((left, right) => byTitle.compare(left.title, right.title))
}

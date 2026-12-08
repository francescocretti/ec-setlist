import type { Song } from '../../brani/brani.types'
import type { Setlist } from '../../scalette/scalette.types'

/** Tests only: a song as the phone stores it. */
export const song = (id: number, title: string, changes: Partial<Song> = {}): Song => ({
  id,
  title,
  bpm: 120,
  metre: '4/4',
  clickMode: 'attacco',
  notes: '',
  createdAt: 0,
  updatedAt: 0,
  ...changes,
})

/** Tests only: a setlist as the phone stores it. */
export const setlist = (id: number, name: string, changes: Partial<Setlist> = {}): Setlist => ({
  id,
  name,
  date: null,
  venue: '',
  items: [],
  createdAt: 0,
  updatedAt: 0,
  ...changes,
})

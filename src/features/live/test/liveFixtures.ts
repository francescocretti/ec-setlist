import type { Song } from '../../brani/brani.types'
import { EMPTY_SONG } from '../../brani/song'
import type { SetlistItem } from '../../scalette/scalette.types'
import { toLiveSetlist } from '../live'
import type { LiveSetlist } from '../live.types'

/** Tests only: a song of the archive. */
export const songOf = (id: number, changes: Partial<Song> = {}): Song => ({
  ...EMPTY_SONG, title: `Brano ${String(id)}`, bpm: 120, id, createdAt: 0, updatedAt: 0, ...changes,
})

/** Tests only: Covo, three songs and a separator. */
export const COVO_SONGS: Song[] = [
  songOf(1, { title: 'Nero su nero', notes: 'Parte Franz da solo, 4 giri.' }),
  songOf(2, { title: 'Lampi', bpm: 140, clickMode: 'continuo' }),
  songOf(3, { title: 'Ballata', bpm: null }),
]

export const COVO_ITEMS: SetlistItem[] = [
  { kind: 'song', songId: 1 },
  { kind: 'song', songId: 2 },
  { kind: 'separator', label: 'Pausa' },
  { kind: 'song', songId: 3 },
]

export const COVO: LiveSetlist = toLiveSetlist(
  { id: 1, name: 'Covo', date: null, venue: '', createdAt: 0, updatedAt: 0, items: COVO_ITEMS },
  new Map(COVO_SONGS.map((song) => [song.id, song])),
)

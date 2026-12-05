import type { Song, SongDraft } from './brani.types'

/**
 * STRUCT-PORT-001: the song archive as the features see it. Drafts are
 * validated before they get here (validateSong); the adapter checks again.
 */
export type SongRepository = {
  list: () => Promise<Song[]>
  get: (id: number) => Promise<Song | null>
  create: (song: SongDraft) => Promise<Song>
  update: (id: number, song: SongDraft) => Promise<Song>
  remove: (id: number) => Promise<void>
}

import type { Song, SongDraft } from '../brani.types'
import type { SongRepository } from '../songRepository'

/** Tests only: the archive in memory, with the repository contract. */
export const createMemorySongRepository = (initial: readonly SongDraft[] = []): SongRepository & {
  songs: () => Song[]
} => {
  let songs: Song[] = []
  let nextId = 1
  const add = (draft: SongDraft): Song => {
    const song = { ...draft, id: nextId, createdAt: 0, updatedAt: 0 }
    nextId += 1
    songs = [...songs, song]
    return song
  }
  for (const draft of initial) {
    add(draft)
  }
  return {
    songs: () => songs,
    list: () => Promise.resolve(songs),
    get: (id) => Promise.resolve(songs.find((song) => song.id === id) ?? null),
    create: (draft) => Promise.resolve(add(draft)),
    update: (id, draft) => {
      const existing = songs.find((song) => song.id === id)
      if (existing === undefined) {
        return Promise.reject(new Error(`Song ${String(id)} not found`))
      }
      const updated = { ...existing, ...draft }
      songs = songs.map((song) => (song.id === id ? updated : song))
      return Promise.resolve(updated)
    },
    remove: (id) => {
      songs = songs.filter((song) => song.id !== id)
      return Promise.resolve()
    },
  }
}

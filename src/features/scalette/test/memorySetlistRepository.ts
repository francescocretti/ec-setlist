import type { Setlist, SetlistDetails, SetlistItem } from '../scalette.types'
import { duplicateDetails } from '../setlist'
import type { SetlistRepository } from '../setlistRepository'

type Seed = SetlistDetails & { items?: SetlistItem[], createdAt?: number }

/** Tests only: the setlists in memory, with the repository contract. */
export const createMemorySetlistRepository = (initial: readonly Seed[] = []): SetlistRepository & {
  setlists: () => Setlist[]
} => {
  let setlists: Setlist[] = []
  let nextId = 1
  const add = ({ items = [], createdAt = nextId, ...details }: Seed): Setlist => {
    const setlist = { ...details, items, id: nextId, createdAt, updatedAt: createdAt }
    nextId += 1
    setlists = [...setlists, setlist]
    return setlist
  }
  for (const seed of initial) {
    add(seed)
  }
  const find = (id: number): Setlist => {
    const found = setlists.find((setlist) => setlist.id === id)
    if (found === undefined) {
      throw new Error(`Setlist ${String(id)} not found`)
    }
    return found
  }
  const change = (id: number, changes: Partial<Setlist>): Promise<Setlist> => {
    if (!setlists.some((setlist) => setlist.id === id)) {
      return Promise.reject(new Error(`Setlist ${String(id)} not found`))
    }
    const updated = { ...find(id), ...changes }
    setlists = setlists.map((setlist) => (setlist.id === id ? updated : setlist))
    return Promise.resolve(updated)
  }
  return {
    setlists: () => setlists,
    list: () => Promise.resolve(setlists.map(({ items, ...setlist }) => ({
      ...setlist,
      songCount: items.filter((item) => item.kind === 'song').length,
    }))),
    get: (id) => Promise.resolve(setlists.find((setlist) => setlist.id === id) ?? null),
    create: (details) => Promise.resolve(add(details)),
    updateDetails: (id, details) => change(id, details),
    setItems: (id, items) => change(id, { items: [...items] }),
    duplicate: (id) => {
      const original = find(id)
      return Promise.resolve(add({ ...duplicateDetails(original), items: original.items }))
    },
    remove: (id) => {
      setlists = setlists.filter((setlist) => setlist.id !== id)
      return Promise.resolve()
    },
    countContaining: (songId) => Promise.resolve(setlists.filter((setlist) =>
      setlist.items.some((item) => item.kind === 'song' && item.songId === songId)).length),
  }
}

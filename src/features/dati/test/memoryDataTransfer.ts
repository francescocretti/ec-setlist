import type { SongRepository } from '../../brani/songRepository'
import type { LiveSessionRepository } from '../../live/liveSessionRepository'
import type { Setlist } from '../../scalette/scalette.types'
import type { SetlistRepository } from '../../scalette/setlistRepository'
import type { DataTransferRepository } from '../dataTransferRepository'
import { resolveItems } from '../importPlan'

/** Tests only: the data transfer over the memory repositories, not atomic. */
export const createMemoryDataTransfer = (
  songs: SongRepository,
  setlists: SetlistRepository,
  liveSessions: LiveSessionRepository,
): DataTransferRepository => ({
  snapshot: async () => {
    const summaries = await setlists.list()
    const full = await Promise.all(summaries.map(({ id }) => setlists.get(id)))
    return {
      songs: await songs.list(),
      setlists: full.filter((setlist): setlist is Setlist => setlist !== null),
    }
  },
  apply: async (plan) => {
    if (plan.mode === 'sostituisci') {
      await liveSessions.clear()
      for (const { id } of await songs.list()) {
        await songs.remove(id)
      }
    }
    for (const { id, song } of plan.updates) {
      await songs.update(id, song)
    }
    const createdIds: number[] = []
    for (const draft of plan.newSongs) {
      createdIds.push((await songs.create(draft)).id)
    }
    for (const id of plan.removedSetlistIds) {
      await setlists.remove(id)
    }
    for (const setlist of plan.setlists) {
      const { id } = await setlists.create(setlist)
      await setlists.setItems(id, resolveItems(setlist, plan.targets, createdIds))
    }
  },
})

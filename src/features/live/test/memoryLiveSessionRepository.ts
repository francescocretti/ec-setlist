import type { LiveSession } from '../live.types'
import type { LiveSessionRepository } from '../liveSessionRepository'

/** Tests only: the Live in progress, in memory. */
export const createMemoryLiveSessionRepository = (
  initial: LiveSession | null = null,
): LiveSessionRepository & { current: () => LiveSession | null } => {
  let session = initial
  return {
    current: () => session,
    get: () => Promise.resolve(session),
    save: (next) => {
      session = next
      return Promise.resolve()
    },
    clear: () => {
      session = null
      return Promise.resolve()
    },
  }
}

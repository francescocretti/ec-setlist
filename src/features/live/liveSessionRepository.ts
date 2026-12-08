import type { LiveSession } from './live.types'

/** STRUCT-PORT-001: where the Live in progress is kept (RF-2A). */
export type LiveSessionRepository = {
  /** The Live left open, or null. */
  get: () => Promise<LiveSession | null>
  /** Replaces any Live saved before. */
  save: (session: LiveSession) => Promise<void>
  clear: () => Promise<void>
}

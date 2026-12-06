import type { Setlist, SetlistDetails, SetlistItem, SetlistSummary } from './scalette.types'

/**
 * STRUCT-PORT-001: the setlists as the features see them. Details and items
 * are validated before they get here; the adapter checks again.
 */
export type SetlistRepository = {
  list: () => Promise<SetlistSummary[]>
  get: (id: number) => Promise<Setlist | null>
  create: (details: SetlistDetails) => Promise<Setlist>
  updateDetails: (id: number, details: SetlistDetails) => Promise<Setlist>
  /** Replaces all the items, in order, in one transaction. */
  setItems: (id: number, items: readonly SetlistItem[]) => Promise<Setlist>
  /** RF-10: a copy with the same venue and items, without a date. */
  duplicate: (id: number) => Promise<Setlist>
  remove: (id: number) => Promise<void>
  /** RF-02: how many setlists contain the song. */
  countContaining: (songId: number) => Promise<number>
}

/** One line of a setlist: a song of the archive or a separator (RF-13). */
export type SetlistItem
  = | { kind: 'song', songId: number }
    | { kind: 'separator', label: string }

/** What the musician edits in the setlist details form. */
export type SetlistDetails = {
  name: string
  /** Calendar day as YYYY-MM-DD, or null. */
  date: string | null
  venue: string
}

type Stored = {
  id: number
  /** Milliseconds since the epoch. */
  createdAt: number
  updatedAt: number
}

/** A setlist with its items in order (RF-10). */
export type Setlist = SetlistDetails & Stored & { items: SetlistItem[] }

/** A setlist in the list (RF-14): separators do not count as songs. */
export type SetlistSummary = SetlistDetails & Stored & { songCount: number }

export type SetlistField = 'name' | 'date' | 'venue'

export type SetlistValidation
  = | { ok: true, details: SetlistDetails }
    | { ok: false, errors: Partial<Record<SetlistField, string>> }

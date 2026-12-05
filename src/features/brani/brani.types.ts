import type { METRE_LABELS } from '../metronomo/metronomo.constants'
import type { ClickMode } from '../metronomo/metronomo.types'

export type MetreLabel = (typeof METRE_LABELS)[number]

/** How the click of a song plays in Live, or no click at all. */
export type SongClickMode = ClickMode | 'nessuno'

/** What the musician edits in the song form. */
export type SongDraft = {
  title: string
  /** Whole BPM from 30 to 300, or null: no click for this song (RF-36). */
  bpm: number | null
  metre: MetreLabel
  clickMode: SongClickMode
  notes: string
}

/** A song of the archive (RF-01). Times in milliseconds since the epoch. */
export type Song = SongDraft & {
  id: number
  createdAt: number
  updatedAt: number
}

export type SongField = 'title' | 'bpm' | 'metre' | 'notes'

export type SongValidation
  = | { ok: true, song: SongDraft }
    | { ok: false, errors: Partial<Record<SongField, string>> }

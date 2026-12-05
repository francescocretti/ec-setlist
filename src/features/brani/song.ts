import { MAX_BPM, METRE_LABELS, MIN_BPM } from '../metronomo/metronomo.constants'
import {
  DEFAULT_SONG_METRE,
  MAX_NOTES_LENGTH,
  MAX_TITLE_LENGTH,
} from './brani.constants'
import type { MetreLabel, SongClickMode, SongDraft, SongField, SongValidation } from './brani.types'

const CLICK_MODES: readonly SongClickMode[] = ['attacco', 'continuo', 'nessuno']

export const EMPTY_SONG: SongDraft = {
  title: '',
  bpm: null,
  metre: DEFAULT_SONG_METRE,
  clickMode: 'attacco',
  notes: '',
}

export const isMetreLabel = (value: string): value is MetreLabel =>
  (METRE_LABELS as readonly string[]).includes(value)

/**
 * CORE-CONTRACT-001: checks a song before it is saved and returns it with
 * the title and notes trimmed, or an Italian message for each wrong field.
 */
export const validateSong = (draft: SongDraft): SongValidation => {
  const title = draft.title.trim()
  const notes = draft.notes.trim()
  const errors: Partial<Record<SongField, string>> = {}
  if (title === '') {
    errors.title = 'Il titolo è obbligatorio.'
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Al massimo ${String(MAX_TITLE_LENGTH)} caratteri.`
  }
  if (draft.bpm !== null
    && (!Number.isInteger(draft.bpm) || draft.bpm < MIN_BPM || draft.bpm > MAX_BPM)) {
    errors.bpm = `Il BPM va da ${String(MIN_BPM)} a ${String(MAX_BPM)}.`
  }
  if (!isMetreLabel(draft.metre)) {
    errors.metre = 'Metro non previsto.'
  }
  if (notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Al massimo ${String(MAX_NOTES_LENGTH)} caratteri.`
  }
  if (!CLICK_MODES.includes(draft.clickMode)) {
    throw new RangeError(`Unknown click mode: ${draft.clickMode}`)
  }
  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, song: { ...draft, title, notes } }
}

/** The click of a song can play: it has a BPM and a click mode. */
export const hasClick = (song: SongDraft): boolean =>
  song.bpm !== null && song.clickMode !== 'nessuno'

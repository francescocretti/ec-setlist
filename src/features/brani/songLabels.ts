import type { SongClickMode, SongDraft } from './brani.types'

export const CLICK_MODE_LABELS: Record<SongClickMode, string> = {
  attacco: 'Attacco',
  continuo: 'Continuo',
  nessuno: 'Nessuno',
}

/** "120 · 4/4", or "Senza BPM · 4/4". */
export const tempoLine = (song: SongDraft): string =>
  `${song.bpm === null ? 'Senza BPM' : String(song.bpm)} · ${song.metre}`

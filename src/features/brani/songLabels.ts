import type { SongClickMode, SongDraft } from './brani.types'

export const CLICK_MODE_LABELS: Record<SongClickMode, string> = {
  attacco: 'Attacco',
  continuo: 'Continuo',
  nessuno: 'Nessuno',
}

/** "120 · 4/4", or "Senza BPM · 4/4". */
export const tempoLine = (song: SongDraft): string =>
  `${song.bpm === null ? 'Senza BPM' : String(song.bpm)} · ${song.metre}`

/** RF-02: the confirmation says how many setlists lose the song. */
export const songRemovalMessage = (title: string, setlists: number | null): string => {
  const archive = `"${title}" sarà tolto dall'archivio`
  if (setlists === null) {
    return `${archive} e dalle scalette che lo contengono.`
  }
  if (setlists === 0) {
    return `${archive}. Non è in nessuna scaletta.`
  }
  return setlists === 1
    ? `${archive}. È in 1 scaletta: sarà tolto anche da lì.`
    : `${archive}. È in ${String(setlists)} scalette: sarà tolto anche da lì.`
}

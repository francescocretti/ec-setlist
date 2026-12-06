import type { Song } from '../brani/brani.types'
import { CLICK_MODE_LABELS } from '../brani/songLabels'
import { barsForMode, buildClickPattern, DEFAULT_EIGHTH_OPTIONS } from '../metronomo/clickPattern'
import { COUNT_IN_BARS } from '../metronomo/metronomo.constants'
import { parseMetre } from '../metronomo/metre'
import type { ClickPattern } from '../metronomo/metronomo.types'
import type { Setlist } from '../scalette/scalette.types'
import type { LiveItem, LiveSetlist } from './live.types'

/**
 * The setlist with its songs, numbered (RF-22). A song missing from the
 * archive is left out: it was deleted, and the database drops it too.
 */
export const toLiveSetlist = (setlist: Setlist, songs: ReadonlyMap<number, Song>): LiveSetlist => {
  const items: LiveItem[] = []
  let songCount = 0
  for (const item of setlist.items) {
    if (item.kind === 'separator') {
      items.push(item)
      continue
    }
    const song = songs.get(item.songId)
    if (song !== undefined) {
      songCount += 1
      items.push({ kind: 'song', song, number: songCount })
    }
  }
  return { id: setlist.id, name: setlist.name, items, songCount }
}

/** A saved position still inside the setlist, which may have changed since. */
export const clampPosition = (position: number, setlist: LiveSetlist): number =>
  Math.min(Math.max(0, Math.trunc(position)), Math.max(0, setlist.items.length - 1))

export const isLast = (setlist: LiveSetlist, position: number): boolean =>
  position >= setlist.items.length - 1

const nextSongAfter = (setlist: LiveSetlist, position: number) =>
  setlist.items.slice(position + 1).find((item) => item.kind === 'song')

/** RF-24: "5 / 14"; on a separator, the song that comes after it. */
export const progressLabel = (setlist: LiveSetlist, position: number): string => {
  const item = setlist.items[position]
  const total = String(setlist.songCount)
  if (item?.kind === 'song') {
    return `${String(item.number)} / ${total}`
  }
  const next = nextSongAfter(setlist, position)
  return next === undefined ? `${total} / ${total}` : `prima del ${String(next.number)} / ${total}`
}

/** "Lampi · 140", or the title alone without a BPM. */
export const shortLine = (song: Song): string =>
  song.bpm === null ? song.title : `${song.title} · ${String(song.bpm)}`

/** RF-24, RF-27: what comes after the current item, or "Fine". */
export const upNext = (setlist: LiveSetlist, position: number): string => {
  const next = setlist.items[position + 1]
  if (next === undefined) {
    return 'Fine'
  }
  return next.kind === 'song' ? shortLine(next.song) : next.label
}

/** RF-36: "120 BPM · 4/4", or "BPM non impostato · 4/4". */
export const stageTempo = (song: Song): string => {
  const tempo = song.bpm === null ? 'BPM non impostato' : `${String(song.bpm)} BPM`
  return `${tempo} · ${song.metre}`
}

export type LiveClick = {
  pattern: ClickPattern
  bars: number
  /** "CLICK · Attacco ×2": the button says the mode (RF-30). */
  label: string
}

/** The click of a song, or null when it has none (RF-36). */
export const liveClick = (song: Song): LiveClick | null => {
  if (song.bpm === null || song.clickMode === 'nessuno') {
    return null
  }
  const mode = song.clickMode
  const bars = mode === 'attacco' ? ` ×${String(COUNT_IN_BARS)}` : ''
  return {
    pattern: buildClickPattern(song.bpm, parseMetre(song.metre), DEFAULT_EIGHTH_OPTIONS),
    bars: barsForMode(mode),
    label: `CLICK · ${CLICK_MODE_LABELS[mode]}${bars}`,
  }
}

/** For the resume question: "dal brano 5, Lampi" or "dalla Pausa". */
export const resumePoint = (setlist: LiveSetlist, position: number): string => {
  const item = setlist.items[position]
  if (item === undefined) {
    return 'dall\'inizio'
  }
  return item.kind === 'song'
    ? `dal brano ${String(item.number)}, ${item.song.title}`
    : `da "${item.label}"`
}

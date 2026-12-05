import {
  COPY_SUFFIX,
  DATE_PART_DIGITS,
  MAX_SEPARATOR_LABEL_LENGTH,
  MAX_SETLIST_NAME_LENGTH,
  MAX_VENUE_LENGTH,
} from './scalette.constants'
import type {
  SetlistDetails,
  SetlistField,
  SetlistItem,
  SetlistSummary,
  SetlistValidation,
} from './scalette.types'

export const EMPTY_DETAILS: SetlistDetails = { name: '', date: null, venue: '' }

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** Year, month (1-12) and day of a YYYY-MM-DD that names a real day. */
export const parseIsoDate = (value: string): [number, number, number] | null => {
  const match = ISO_DATE.exec(value)
  if (match === null) {
    return null
  }
  const [, year, month, day] = match.map(Number) as [number, number, number, number]
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? [year, month, day]
    : null
}

/**
 * CORE-CONTRACT-001: checks the details before they are saved and returns
 * them trimmed, or an Italian message for each wrong field.
 */
export const validateDetails = (draft: SetlistDetails): SetlistValidation => {
  const name = draft.name.trim()
  const venue = draft.venue.trim()
  const errors: Partial<Record<SetlistField, string>> = {}
  if (name === '') {
    errors.name = 'Il nome è obbligatorio.'
  } else if (name.length > MAX_SETLIST_NAME_LENGTH) {
    errors.name = `Al massimo ${String(MAX_SETLIST_NAME_LENGTH)} caratteri.`
  }
  if (draft.date !== null && parseIsoDate(draft.date) === null) {
    errors.date = 'Data non valida.'
  }
  if (venue.length > MAX_VENUE_LENGTH) {
    errors.venue = `Al massimo ${String(MAX_VENUE_LENGTH)} caratteri.`
  }
  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, details: { name, date: draft.date, venue } }
}

/** A separator label, trimmed, or null when it is empty or too long. */
export const separatorLabel = (label: string): string | null => {
  const trimmed = label.trim()
  return trimmed === '' || trimmed.length > MAX_SEPARATOR_LABEL_LENGTH ? null : trimmed
}

/** Why a list of items cannot be saved, or null when it can. */
export const itemsProblem = (items: readonly SetlistItem[]): string | null => {
  const seen = new Set<number>()
  for (const item of items) {
    if (item.kind === 'separator') {
      if (separatorLabel(item.label) !== item.label) {
        return 'separator label'
      }
    } else if (seen.has(item.songId)) {
      return `song ${String(item.songId)} twice`
    } else {
      seen.add(item.songId)
    }
  }
  return null
}

/** RF-11: songs go at the end, each one once; songs already there are skipped. */
export const addSongs = (
  items: readonly SetlistItem[],
  songIds: readonly number[],
): SetlistItem[] => {
  const present = new Set(items.flatMap((item) => (item.kind === 'song' ? [item.songId] : [])))
  const added: SetlistItem[] = []
  for (const songId of songIds) {
    if (!present.has(songId)) {
      present.add(songId)
      added.push({ kind: 'song', songId })
    }
  }
  return [...items, ...added]
}

/** RF-13: a separator at the end; an empty label adds nothing. */
export const addSeparator = (items: readonly SetlistItem[], label: string): SetlistItem[] => {
  const checked = separatorLabel(label)
  return checked === null ? [...items] : [...items, { kind: 'separator', label: checked }]
}

/** RF-12: takes one item out; the song stays in the archive. */
export const removeAt = (items: readonly SetlistItem[], index: number): SetlistItem[] =>
  items.filter((_item, position) => position !== index)

/** RF-12: moves the item at `from` to `to`, both clamped to the list. */
export const moveItem = (
  items: readonly SetlistItem[],
  from: number,
  to: number,
): SetlistItem[] => {
  const last = items.length - 1
  const target = Math.min(last, Math.max(0, to))
  const moved = items[from]
  if (moved === undefined || target === from) {
    return [...items]
  }
  const rest = removeAt(items, from)
  return [...rest.slice(0, target), moved, ...rest.slice(target)]
}

/** The song number of each item (1, 2, …), null for separators. */
export const songNumbers = (items: readonly SetlistItem[]): (number | null)[] => {
  let count = 0
  return items.map((item) => {
    if (item.kind === 'separator') {
      return null
    }
    count += 1
    return count
  })
}

/** RF-10: the details of a copy, for another evening: no date. */
export const duplicateDetails = (details: SetlistDetails): SetlistDetails => ({
  name: `${details.name.slice(0, MAX_SETLIST_NAME_LENGTH - COPY_SUFFIX.length)}${COPY_SUFFIX}`,
  date: null,
  venue: details.venue,
})

/** RF-14: latest date first; setlists without a date after, newest first. */
export const sortSetlists = (setlists: readonly SetlistSummary[]): SetlistSummary[] =>
  [...setlists].sort((left, right) => {
    if (left.date !== right.date) {
      if (left.date === null) {
        return 1
      }
      if (right.date === null) {
        return -1
      }
      return right.date.localeCompare(left.date)
    }
    return right.createdAt - left.createdAt
  })

const dateFormat = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** "12 dicembre 2026" for "2026-12-12"; an invalid date reads as given. */
export const formatDate = (iso: string): string => {
  const parts = parseIsoDate(iso)
  if (parts === null) {
    return iso
  }
  const [year, month, day] = parts
  return dateFormat.format(new Date(year, month - 1, day))
}

/** YYYY-MM-DD of a local calendar day. */
export const toIsoDate = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(DATE_PART_DIGITS, '0')
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

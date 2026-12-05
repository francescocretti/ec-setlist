/** Setlist data limits (docs/features/scalette/plan.md). */
export const MAX_SETLIST_NAME_LENGTH = 120
export const MAX_VENUE_LENGTH = 120
export const MAX_SEPARATOR_LABEL_LENGTH = 40

/** Ready-made separator labels (RF-13); any other label is typed. */
export const SEPARATOR_PRESETS = ['Pausa', 'Bis', 'Set 2'] as const

/** Appended to the name of a duplicated setlist. */
export const COPY_SUFFIX = ' (copia)'

/** Digits of the month and day in YYYY-MM-DD. */
export const DATE_PART_DIGITS = 2

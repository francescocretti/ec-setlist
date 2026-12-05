/** Data rules of a song (docs/04-requisiti.md, data model). */
export const MAX_TITLE_LENGTH = 120
export const MAX_NOTES_LENGTH = 2000
export const DEFAULT_SONG_METRE = '4/4'

/** Tap tempo (RF-04): proposes a BPM from the last taps. */
export const TAP_MIN_TAPS = 4
export const TAP_MAX_TAPS = 8
export const TAP_RESET_MS = 2000
export const MILLISECONDS_PER_MINUTE = 60_000

/** Song form. */
export const DEFAULT_BPM = 120
export const SMALL_BPM_STEP = 1
export const LARGE_BPM_STEP = 5
export const NOTES_LINES = 4
export const PREVIEW_BUTTON_HEIGHT = 64
export const NOTES_MIN_HEIGHT = 96

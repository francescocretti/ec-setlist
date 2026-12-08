/** RF-29: how long "Esci" is held to leave the Live, in milliseconds. */
export const EXIT_HOLD_MS = 1000

/** A swipe (RF-25): this far sideways, in dp, and mostly sideways. */
export const SWIPE_MIN_DISTANCE = 60
/** A quick flick counts even if shorter: speed in dp per millisecond. */
export const SWIPE_MIN_VELOCITY = 0.5
export const SWIPE_FLICK_DISTANCE = 30
/** Sideways must beat vertical by this factor, so scrolling notes is not a swipe. */
export const SWIPE_DIRECTION_RATIO = 2
/** A move this far sideways is claimed from the buttons and the notes. */
export const SWIPE_CLAIM_DISTANCE = 12

/** Long text shrinks down to this share of its size, then the notes scroll. */
export const MIN_FONT_SCALE = 0.6

/** The beat dots on stage, larger than in Modifica (RF-34). */
export const STAGE_DOT_SCALE = 1.5

/** A long title wraps on two lines before it shrinks. */
export const TITLE_LINES = 2

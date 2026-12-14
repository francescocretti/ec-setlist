/** Electric Circus identity, from ec-cash (decision 2026-12-05): dark only. */
export const COLORS = {
  background: '#0d0a0b',
  stage: '#000000',
  surface: '#17110f',
  surfaceRaised: '#221a1c',
  border: '#2f2427',
  text: '#f6eee9',
  muted: '#a18e8a',
  primary: '#b85b65',
  onPrimary: '#fffaf2',
  gold: '#f2c14e',
  goldSoft: '#2a2110',
  danger: '#e0664e',
  success: '#7fbf8a',
} as const

/**
 * Live (docs/05-interfaccia.md): pure black and few colours with a fixed
 * meaning. RNF-04 asks 7:1 on stage, so the grey is lighter than COLORS.muted
 * and commands are a dark pink with cream text, outlined in the brand pink.
 */
export const STAGE_COLORS = {
  background: '#000000',
  text: '#f6eee9',
  muted: '#b3a29e',
  accent: '#f2c14e',
  command: '#6e2f37',
  commandBorder: '#b85b65',
  warning: '#f2c14e',
} as const

export const SPACING_XS = 4
export const SPACING_SM = 8
export const SPACING_MD = 12
export const SPACING_LG = 16
export const SPACING_XL = 24
export const SPACING_XXL = 48

export const RADIUS_MD = 12
export const RADIUS_LG = 16
export const RADIUS_PILL = 999

export const BORDER_THIN = 1
export const BORDER_THICK = 2

/** RNF-05: minimum touch target in dp. */
export const MIN_TOUCH_TARGET = 48

/** The "Elimina" button a swipe uncovers in a list row, in dp. */
export const SWIPE_ACTION_WIDTH = 96

/** The gold bar that marks what comes next on stage, in dp. */
export const STAGE_ACCENT_BAR = 4

/** RNF-05: minimum touch target on stage, in dp. */
export const STAGE_TOUCH_TARGET = 72

/** Icons in the tab bar and in the slim top bar, in dp. */
export const ICON_SIZE = 24
export const ICON_SIZE_SMALL = 20

/** The app name in the top bar, spaced out. */
export const TITLE_LETTER_SPACING = 3

/** A control that cannot be used right now. */
export const OPACITY_DISABLED = 0.5

/** Type scale in sp (Open Sans in ec-cash; system font for now). */
export const FONT_SIZE_LABEL = 13
export const FONT_SIZE_BODY = 16
export const FONT_SIZE_LARGE = 22
export const FONT_SIZE_TITLE = 24
export const FONT_SIZE_DISPLAY = 44

/** RNF-04: type scale on stage, readable from 1–2 metres, in sp. */
export const STAGE_FONT_SIZE_LABEL = 20
export const STAGE_FONT_SIZE_NOTES = 22
export const STAGE_FONT_SIZE_COMMAND = 26
export const STAGE_FONT_SIZE_NEXT = 34
export const STAGE_FONT_SIZE_LIST = 30
export const STAGE_FONT_SIZE_TEMPO = 40
export const STAGE_FONT_SIZE_TITLE = 48

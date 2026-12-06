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

/** A control that cannot be used right now. */
export const OPACITY_DISABLED = 0.5

/** Type scale in sp (Open Sans in ec-cash; system font for now). */
export const FONT_SIZE_LABEL = 13
export const FONT_SIZE_BODY = 16
export const FONT_SIZE_LARGE = 22
export const FONT_SIZE_TITLE = 24
export const FONT_SIZE_DISPLAY = 44

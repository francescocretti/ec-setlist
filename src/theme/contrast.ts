const HEX_RADIX = 16
const CHANNEL_MAX = 255
const RED_SHIFT = 16
const GREEN_SHIFT = 8
const CHANNEL_MASK = 0xff
const SRGB_LINEAR_LIMIT = 0.04045
const SRGB_LINEAR_SLOPE = 12.92
const SRGB_OFFSET = 0.055
const SRGB_SCALE = 1.055
const SRGB_GAMMA = 2.4
const RED_WEIGHT = 0.2126
const GREEN_WEIGHT = 0.7152
const BLUE_WEIGHT = 0.0722
const FLARE = 0.05

const linear = (channel: number): number => {
  const value = channel / CHANNEL_MAX
  return value <= SRGB_LINEAR_LIMIT
    ? value / SRGB_LINEAR_SLOPE
    : ((value + SRGB_OFFSET) / SRGB_SCALE) ** SRGB_GAMMA
}

const luminance = (hex: string): number => {
  const value = Number.parseInt(hex.slice(1), HEX_RADIX)
  return RED_WEIGHT * linear((value >> RED_SHIFT) & CHANNEL_MASK)
    + GREEN_WEIGHT * linear((value >> GREEN_SHIFT) & CHANNEL_MASK)
    + BLUE_WEIGHT * linear(value & CHANNEL_MASK)
}

/** WCAG contrast ratio of two "#rrggbb" colours, from 1 to 21. */
export const contrastRatio = (first: string, second: string): number => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return ((light ?? 0) + FLARE) / ((dark ?? 0) + FLARE)
}

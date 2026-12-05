import { SUPPORTED_DENOMINATORS } from './metronomo.constants'
import type { Denominator, Metre } from './metronomo.types'

const METRE_FORMAT = /^(\d+)\/(\d+)$/

const isDenominator = (value: number): value is Denominator =>
  (SUPPORTED_DENOMINATORS as readonly number[]).includes(value)

/** Reads a metre written as "6/8". */
export const parseMetre = (text: string): Metre => {
  const match = METRE_FORMAT.exec(text.trim())
  const denominator = Number(match?.[2])
  if (match === null || !isDenominator(denominator)) {
    throw new RangeError(`Not a supported metre: "${text}"`)
  }
  return { numerator: Number(match[1]), denominator }
}

export const formatMetre = ({ numerator, denominator }: Metre): string =>
  `${String(numerator)}/${String(denominator)}`

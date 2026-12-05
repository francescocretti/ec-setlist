import type { SUPPORTED_DENOMINATORS } from './metronomo.constants'

export type Denominator = (typeof SUPPORTED_DENOMINATORS)[number]

export type Metre = {
  numerator: number
  denominator: Denominator
}

/** How the click of a song plays in Live: count-in or until stopped. */
export type ClickMode = 'attacco' | 'continuo'

/** Note the BPM refers to in metres in eighths (docs/07, question 6). */
export type EighthMetreReference = 'semiminima' | 'semiminima-puntata'

/** Which pulses click in compound metres: every eighth or main beats only. */
export type CompoundSubdivision = 'crome' | 'principali'

export type EighthMetreOptions = {
  reference: EighthMetreReference
  subdivision: CompoundSubdivision
}

/** 0 normal, 1 secondary, 2 strong; the values the native engine expects. */
export type AccentLevel = 0 | 1 | 2

/** What the engine plays: equal pulses and the accent of each in a bar. */
export type ClickPattern = {
  pulsesPerMinute: number
  accents: AccentLevel[]
}

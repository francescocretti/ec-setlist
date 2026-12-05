import { barsForMode, buildClickPattern } from './clickPattern'
import { MAX_BPM, MAX_PULSES_PER_MINUTE } from './metronomo.constants'

describe('buildClickPattern', () => {
  describe('simple metres: BPM on the quarter note', () => {
    it('plays 4/4 at the BPM with a strong first beat', () => {
      expect(buildClickPattern(120, { numerator: 4, denominator: 4 })).toEqual({
        pulsesPerMinute: 120,
        accents: [2, 0, 0, 0],
      })
    })

    it('plays 3/4 with three pulses per bar', () => {
      expect(buildClickPattern(96, { numerator: 3, denominator: 4 })).toEqual({
        pulsesPerMinute: 96,
        accents: [2, 0, 0],
      })
    })

    it('plays 2/2 on the half note, at half the quarter-note BPM', () => {
      expect(buildClickPattern(120, { numerator: 2, denominator: 2 })).toEqual({
        pulsesPerMinute: 60,
        accents: [2, 0],
      })
    })
  })

  describe('6/8', () => {
    const sixEight = { numerator: 6, denominator: 8 } as const

    it('starts with every eighth, BPM on the quarter, accents on 1 and 4', () => {
      expect(buildClickPattern(120, sixEight)).toEqual({
        pulsesPerMinute: 240,
        accents: [2, 0, 0, 1, 0, 0],
      })
    })

    it('can refer the BPM to the dotted quarter', () => {
      expect(buildClickPattern(120, sixEight, { reference: 'semiminima-puntata', subdivision: 'crome' }))
        .toEqual({ pulsesPerMinute: 360, accents: [2, 0, 0, 1, 0, 0] })
    })

    it('can click the two main beats only', () => {
      expect(buildClickPattern(120, sixEight, { reference: 'semiminima-puntata', subdivision: 'principali' }))
        .toEqual({ pulsesPerMinute: 120, accents: [2, 0] })
      expect(buildClickPattern(120, sixEight, { reference: 'semiminima', subdivision: 'principali' }))
        .toEqual({ pulsesPerMinute: 80, accents: [2, 0] })
    })
  })

  describe('other metres in eighths', () => {
    it('groups 12/8 in four threes', () => {
      expect(buildClickPattern(100, { numerator: 12, denominator: 8 }).accents)
        .toEqual([2, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0])
    })

    it('groups 7/8 as 2+2+3 and always clicks every eighth', () => {
      const expected = { pulsesPerMinute: 280, accents: [2, 0, 1, 0, 1, 0, 0] }
      expect(buildClickPattern(140, { numerator: 7, denominator: 8 })).toEqual(expected)
      const mainBeats = { reference: 'semiminima', subdivision: 'principali' } as const
      expect(buildClickPattern(140, { numerator: 7, denominator: 8 }, mainBeats)).toEqual(expected)
    })

    it('groups 5/8 as 2+3 and 3/8 as one group', () => {
      expect(buildClickPattern(120, { numerator: 5, denominator: 8 }).accents)
        .toEqual([2, 0, 1, 0, 0])
      expect(buildClickPattern(120, { numerator: 3, denominator: 8 }).accents).toEqual([2, 0, 0])
    })
  })

  it('never exceeds the native engine limit of 900 pulses per minute', () => {
    const fastest = buildClickPattern(MAX_BPM, { numerator: 12, denominator: 8 }, {
      reference: 'semiminima-puntata',
      subdivision: 'crome',
    })
    expect(fastest.pulsesPerMinute).toBe(MAX_PULSES_PER_MINUTE)
    expect(MAX_PULSES_PER_MINUTE).toBe(900)
  })

  describe('invalid input', () => {
    it.each([29, 301, 120.5, Number.NaN])('rejects BPM %p', (bpm) => {
      expect(() => buildClickPattern(bpm, { numerator: 4, denominator: 4 })).toThrow(RangeError)
    })

    it('rejects a numerator outside 1 to 32', () => {
      expect(() => buildClickPattern(120, { numerator: 0, denominator: 4 })).toThrow(RangeError)
      expect(() => buildClickPattern(120, { numerator: 33, denominator: 4 })).toThrow(RangeError)
    })
  })
})

describe('barsForMode', () => {
  it('plays two bars for the count-in and runs on for continuous', () => {
    expect(barsForMode('attacco')).toBe(2)
    expect(barsForMode('continuo')).toBe(0)
  })
})

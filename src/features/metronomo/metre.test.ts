import { formatMetre, parseMetre } from './metre'

describe('metre', () => {
  it('reads and writes metres such as 6/8', () => {
    expect(parseMetre('6/8')).toEqual({ numerator: 6, denominator: 8 })
    expect(parseMetre(' 12/8 ')).toEqual({ numerator: 12, denominator: 8 })
    expect(formatMetre({ numerator: 3, denominator: 4 })).toBe('3/4')
  })

  it.each(['6/7', '4-4', '', '/4'])('rejects %p', (text) => {
    expect(() => parseMetre(text)).toThrow(RangeError)
  })
})

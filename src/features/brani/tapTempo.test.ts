import { addTap, bpmFromTaps } from './tapTempo'

const tapEvery = (interval: number, count: number, start = 1000): number[] =>
  Array.from({ length: count }, (_, index) => start + index * interval)
    .reduce<number[]>((taps, now) => addTap(taps, now), [])

describe('tap tempo', () => {
  it('proposes nothing before four taps', () => {
    expect(bpmFromTaps(tapEvery(500, 3))).toBeNull()
  })

  it('proposes the BPM of the mean interval', () => {
    expect(bpmFromTaps(tapEvery(500, 4))).toBe(120)
    expect(bpmFromTaps([0, 480, 1000, 1500, 1990])).toBe(121)
  })

  it('keeps only the last eight taps', () => {
    expect(tapEvery(500, 12)).toHaveLength(8)
  })

  it('starts again after a pause of more than two seconds', () => {
    const taps = addTap(tapEvery(500, 6), 1000 + 5 * 500 + 2001)
    expect(taps).toHaveLength(1)
  })

  it('keeps the BPM within 30 and 300', () => {
    expect(bpmFromTaps(tapEvery(100, 5))).toBe(300)
    expect(bpmFromTaps(tapEvery(1990, 5))).toBe(30)
  })
})

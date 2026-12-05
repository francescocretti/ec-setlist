import { describeBar } from './BeatDots'

describe('describeBar', () => {
  it('names the strong and the secondary accents of 6/8', () => {
    expect(describeBar([2, 0, 0, 1, 0, 0]))
      .toBe('6 battiti per battuta, accento forte su 1, leggero su 4')
  })

  it('lists every secondary accent of 12/8', () => {
    expect(describeBar([2, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0]))
      .toBe('12 battiti per battuta, accento forte su 1, leggero su 4, 7, 10')
  })
})

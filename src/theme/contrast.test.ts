import { contrastRatio } from './contrast'
import { COLORS, STAGE_COLORS } from './theme.constants'

const STAGE_MINIMUM = 7

describe('contrastRatio', () => {
  it('spans from 1 for equal colours to 21 for black on white', () => {
    expect(contrastRatio('#123456', '#123456')).toBeCloseTo(1)
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21)
  })
})

describe('stage colours (RNF-04)', () => {
  it.each([
    ['text', STAGE_COLORS.text, STAGE_COLORS.background],
    ['grey', STAGE_COLORS.muted, STAGE_COLORS.background],
    ['gold', STAGE_COLORS.accent, STAGE_COLORS.background],
    ['text on a command', STAGE_COLORS.text, STAGE_COLORS.command],
  ])('reach 7:1 for %s', (_name, foreground, background) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(STAGE_MINIMUM)
  })

  it('needs its own grey: the one of Modifica is below 7:1 on black', () => {
    expect(contrastRatio(COLORS.muted, STAGE_COLORS.background)).toBeLessThan(STAGE_MINIMUM)
  })
})

describe('Modifica colours (WCAG 2.2 AA)', () => {
  const NORMAL_TEXT_MINIMUM = 4.5

  it('reach 4.5:1 for the "Elimina" a swipe uncovers', () => {
    expect(contrastRatio(COLORS.danger, COLORS.surfaceRaised))
      .toBeGreaterThanOrEqual(NORMAL_TEXT_MINIMUM)
  })
})

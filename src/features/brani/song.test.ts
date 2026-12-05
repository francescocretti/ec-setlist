import { EMPTY_SONG, hasClick, validateSong } from './song'
import type { SongDraft } from './brani.types'

const draft = (changes: Partial<SongDraft>): SongDraft => ({ ...EMPTY_SONG, title: 'Lampi', ...changes })

describe('validateSong', () => {
  it('accepts a song and trims title and notes', () => {
    expect(validateSong(draft({ title: '  Lampi ', bpm: 140, notes: ' Drop D \n' }))).toEqual({
      ok: true,
      song: { ...EMPTY_SONG, title: 'Lampi', bpm: 140, notes: 'Drop D' },
    })
  })

  it('accepts a song without BPM', () => {
    expect(validateSong(draft({ bpm: null })).ok).toBe(true)
  })

  it('requires a title', () => {
    expect(validateSong(draft({ title: '   ' }))).toEqual({
      ok: false,
      errors: { title: 'Il titolo è obbligatorio.' },
    })
  })

  it.each([29, 301, 120.5, Number.NaN])('rejects BPM %p', (bpm) => {
    expect(validateSong(draft({ bpm }))).toEqual({
      ok: false,
      errors: { bpm: 'Il BPM va da 30 a 300.' },
    })
  })

  it('rejects a metre outside the list and over-long text', () => {
    const result = validateSong(draft({
      // A value read from somewhere untyped, such as an old database row.
      metre: '11/16' as SongDraft['metre'],
      title: 'x'.repeat(121),
      notes: 'y'.repeat(2001),
    }))
    expect(result.ok).toBe(false)
    expect(result.ok ? {} : Object.keys(result.errors).sort((a, b) => a.localeCompare(b))).toEqual(['metre', 'notes', 'title'])
  })
})

describe('hasClick', () => {
  it('needs both a BPM and a click mode', () => {
    expect(hasClick(draft({ bpm: 120 }))).toBe(true)
    expect(hasClick(draft({ bpm: null }))).toBe(false)
    expect(hasClick(draft({ bpm: 120, clickMode: 'nessuno' }))).toBe(false)
  })
})

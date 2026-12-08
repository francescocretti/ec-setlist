import { FILE_FORMAT, MAX_FILE_BYTES, MAX_FILE_ITEMS } from './dati.constants'
import { readTransfer } from './readTransfer'

const LAMPI = { ref: 1, title: ' Lampi ', bpm: 140, metre: '4/4', clickMode: 'attacco', notes: '' }

const file = (changes: Record<string, unknown> = {}) => JSON.stringify({
  format: FILE_FORMAT,
  version: 1,
  songs: [LAMPI],
  setlists: [{ name: 'Torino', date: '2027-01-09', venue: '', items: [{ song: 1 }, { separator: ' Bis ' }] }],
  ...changes,
})

const message = (text: string) => {
  const result = readTransfer(text)
  return result.ok ? null : result.message
}

const withSong = (changes: Record<string, unknown>) => file({ songs: [{ ...LAMPI, ...changes }] })
const withSetlist = (changes: Record<string, unknown>) => file({
  setlists: [{ name: 'Torino', date: null, venue: '', items: [], ...changes }],
})

describe('readTransfer', () => {
  it('reads a good file, trimmed as the forms do', () => {
    expect(readTransfer(file())).toEqual({
      ok: true,
      transfer: {
        songs: [{ title: 'Lampi', bpm: 140, metre: '4/4', clickMode: 'attacco', notes: '' }],
        setlists: [{
          name: 'Torino',
          date: '2027-01-09',
          venue: '',
          items: [{ kind: 'song', song: 0 }, { kind: 'separator', label: 'Bis' }],
        }],
      },
    })
  })

  it('accepts songs without notes and setlists without venue', () => {
    const result = readTransfer(file({
      songs: [{ ref: 1, title: 'Lampi', bpm: 140, metre: '4/4', clickMode: 'attacco' }],
      setlists: [{ name: 'Torino', date: null, items: [] }],
    }))

    expect(result.ok && result.transfer.songs[0]?.notes).toBe('')
    expect(result.ok && result.transfer.setlists[0]?.venue).toBe('')
  })

  it('refuses what is not a file of EC Setlist', () => {
    expect(message('{"format":"altro","version":1}')).toBe('Non è un file di EC Setlist.')
    expect(message('[1, 2]')).toBe('Non è un file di EC Setlist.')
    expect(message(file({ version: 0 }))).toBe('Non è un file di EC Setlist.')
    expect(message(file({ version: '1' }))).toBe('Non è un file di EC Setlist.')
  })

  it('asks to update the app for a newer file', () => {
    expect(message(file({ version: 2 }))).toMatch(/versione più nuova/)
  })

  it('refuses a broken or too large file', () => {
    expect(message('{"format": "ec-setl')).toBe('Il file è danneggiato: il contenuto non è leggibile.')
    expect(message(' '.repeat(MAX_FILE_BYTES + 1))).toMatch(/troppo grande/)
  })

  it.each([
    [{ bpm: 400 }, 'il brano n. 1 non è valido'],
    [{ bpm: '140' }, 'il brano n. 1 non è valido'],
    [{ title: '  ' }, 'il brano n. 1 non è valido'],
    [{ title: 7 }, 'il brano n. 1 non è leggibile'],
    [{ metre: '5/3' }, 'il brano n. 1 non è valido'],
    [{ clickMode: 'forte' }, 'il brano n. 1 non è valido'],
    [{ ref: 'uno' }, 'il brano n. 1 non ha un riferimento valido'],
  ])('refuses a song with %j', (changes, problem) => {
    expect(message(withSong(changes))).toBe(`Il file è danneggiato: ${problem}.`)
  })

  it.each([
    [{ name: '' }, 'la scaletta n. 1 non è valida'],
    [{ date: '2027-02-30' }, 'la scaletta n. 1 non è valida'],
    [{ date: 20270109 }, 'la scaletta n. 1 non è valida'],
    [{ items: [{ song: 9 }] }, 'la scaletta n. 1 indica un brano che non c\'è'],
    [{ items: [{ song: 1 }, { song: 1 }] }, 'la scaletta n. 1 ha un brano due volte'],
    [{ items: [{ separator: '' }] }, 'la scaletta n. 1 ha un separatore non valido'],
    [{ items: [7] }, 'la scaletta n. 1 non è leggibile'],
    [{ items: 'tutti' }, 'la scaletta n. 1 non è leggibile'],
  ])('refuses a setlist with %j', (changes, problem) => {
    expect(message(withSetlist(changes))).toBe(`Il file è danneggiato: ${problem}.`)
  })

  it('refuses lists that are missing, too long, or refs used twice', () => {
    expect(message(file({ songs: undefined }))).toMatch(/l'elenco dei brani non è leggibile/)
    expect(message(file({ setlists: {} }))).toMatch(/l'elenco delle scalette non è leggibile/)
    expect(message(withSetlist({ items: Array.from({ length: MAX_FILE_ITEMS + 1 }, () => ({ separator: 'Bis' })) })))
      .toMatch(/troppe voci/)
    expect(message(file({ songs: [LAMPI, { ...LAMPI, title: 'Zorro' }] })))
      .toMatch(/due brani hanno lo stesso riferimento/)
    expect(message(file({ songs: [null] }))).toMatch(/il brano n. 1 non è leggibile/)
  })
})

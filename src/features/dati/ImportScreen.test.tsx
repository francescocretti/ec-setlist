import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Alert } from 'react-native'

import { EMPTY_SONG } from '../brani/song'
import { createMemorySongRepository } from '../brani/test/memorySongRepository'
import { createMemoryLiveSessionRepository } from '../live/test/memoryLiveSessionRepository'
import { createMemorySetlistRepository } from '../scalette/test/memorySetlistRepository'
import { MAX_FILE_BYTES } from './dati.constants'
import { ImportScreen } from './ImportScreen'
import { createFakeFiles } from './test/fakeFiles'
import { createMemoryDataTransfer } from './test/memoryDataTransfer'
import { writeTransfer } from './transferFile'

const META = { exportedAt: new Date(0), appVersion: '0.1.0' }

const FILE = writeTransfer({
  songs: [
    { ...EMPTY_SONG, title: 'LAMPI', bpm: 132, notes: 'del file' },
    { ...EMPTY_SONG, title: 'Nuova', bpm: 100 },
    { ...EMPTY_SONG, title: 'Zorro', bpm: 96 },
  ],
  setlists: [
    { name: 'Torino', date: null, venue: '', items: [{ kind: 'song', song: 1 }] },
    { name: 'Milano', date: null, venue: '', items: [{ kind: 'song', song: 0 }] },
  ],
}, META)

const setUp = async (picked: Parameters<ReturnType<typeof createFakeFiles>['willPick']>[0] = FILE) => {
  const songs = createMemorySongRepository([
    { ...EMPTY_SONG, title: 'Lampi', bpm: 120, notes: 'mie' },
    { ...EMPTY_SONG, title: 'Zorro', bpm: 96 },
  ])
  const setlists = createMemorySetlistRepository([{ name: 'Torino', date: null, venue: '' }])
  const liveSessions = createMemoryLiveSessionRepository({ setlistId: 1, position: 0 })
  const data = createMemoryDataTransfer(songs, setlists, liveSessions)
  const fake = createFakeFiles()
  fake.willPick(picked)
  const onDone = jest.fn()
  const onCancel = jest.fn()
  await render(<ImportScreen data={data} files={fake.files} onCancel={onCancel} onDone={onDone} />)
  return { songs, setlists, liveSessions, data, onDone, onCancel }
}

const pick = async () => {
  await fireEvent.press(screen.getByRole('button', { name: 'Scegli il file' }))
}

describe('ImportScreen', () => {
  it('shows what a merge changes before doing it', async () => {
    const { songs } = await setUp()

    await pick()

    expect(await screen.findByText('Brani nuovi (1)')).toBeOnTheScreen()
    expect(screen.getByText('Nuova')).toBeOnTheScreen()
    expect(screen.getByText('Lampi: BPM 120 → 132')).toBeOnTheScreen()
    expect(screen.getByText('1 brano del file c\'è già, uguali.')).toBeOnTheScreen()
    expect(screen.getByText('Scalette nuove (1)')).toBeOnTheScreen()
    expect(screen.getByText('Milano')).toBeOnTheScreen()
    expect(screen.getByText('Scalette sostituite (1)')).toBeOnTheScreen()
    expect(screen.getByRole('radio', { name: 'Unisci ai miei' })).toBeChecked()
    expect(screen.getByText('Le note dei brani che hai già restano le tue.')).toBeOnTheScreen()
    expect(songs.songs()).toHaveLength(2)
  })

  it('says nothing about my notes when no song of the file is mine', async () => {
    await setUp(writeTransfer({ songs: [{ ...EMPTY_SONG, title: 'Nuova' }], setlists: [] }, META))

    await pick()

    expect(await screen.findByText('Brani nuovi (1)')).toBeOnTheScreen()
    expect(screen.queryByText('Le note dei brani che hai già restano le tue.')).toBeNull()
  })

  it('merges after Importa, keeping my notes', async () => {
    const { songs, setlists, liveSessions, onDone } = await setUp()
    await pick()

    await fireEvent.press(await screen.findByRole('button', { name: 'Importa' }))

    expect(await screen.findByText('Importati: 1 brano nuovo, 1 brano aggiornato, 2 scalette.'))
      .toBeOnTheScreen()
    expect(songs.songs().map(({ title, bpm, notes }) => [title, bpm, notes])).toEqual([
      ['Lampi', 132, 'mie'],
      ['Zorro', 96, ''],
      ['Nuova', 100, ''],
    ])
    expect(setlists.setlists().map(({ name }) => name)).toEqual(['Torino', 'Milano'])
    expect(liveSessions.current()).not.toBeNull()
    await fireEvent.press(screen.getByRole('button', { name: 'Fine' }))
    expect(onDone).toHaveBeenCalled()
  })

  it('replaces everything only after the second confirmation', async () => {
    const alert = jest.spyOn(Alert, 'alert')
    const { songs, liveSessions } = await setUp()
    await pick()
    await fireEvent.press(await screen.findByRole('radio', { name: 'Sostituisci tutto' }))

    expect(screen.getByText('Cancella dal telefono 2 brani e 1 scaletta e mette 3 brani e 2 scalette del file.'))
      .toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Importa' }))
    expect(alert).toHaveBeenCalledWith('Sostituire tutti i dati?', expect.any(String), expect.anything())
    expect(songs.songs()).toHaveLength(2)

    const buttons = alert.mock.calls[0]?.[2]
    await act(async () => {
      buttons?.find((button) => button.style === 'destructive')?.onPress?.()
      await Promise.resolve()
    })
    expect(await screen.findByText(/^Importati: 3 brani nuovi, 2 scalette/)).toBeOnTheScreen()
    expect(songs.songs().map(({ title }) => title)).toEqual(['LAMPI', 'Nuova', 'Zorro'])
    expect(liveSessions.current()).toBeNull()
  })

  it('says what is wrong with a bad file, and lets choose again', async () => {
    await setUp('{"format":"altro"}')

    await pick()

    expect(await screen.findByText('Non è un file di EC Setlist.')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Scegli il file' })).toBeEnabled()
  })

  it('refuses a file too large without reading it', async () => {
    const read = jest.fn()
    await setUp({ size: MAX_FILE_BYTES + 1, read })

    await pick()

    expect(await screen.findByText(/troppo grande/)).toBeOnTheScreen()
    expect(read).not.toHaveBeenCalled()
  })

  it('stays as it was when the picker is cancelled or fails', async () => {
    await setUp(null)

    await pick()
    expect(await screen.findByRole('button', { name: 'Scegli il file' })).toBeOnTheScreen()
    expect(screen.queryByText(/Non riesco/)).toBeNull()
  })

  it('says so when the file cannot be read', async () => {
    await setUp({ size: null, read: () => Promise.reject(new Error('gone')) })

    await pick()

    expect(await screen.findByText('Non riesco a leggere il file. Riprova.')).toBeOnTheScreen()
  })

  it('offers nothing to import from an empty file', async () => {
    await setUp(writeTransfer({ songs: [], setlists: [] }, META))

    await pick()

    expect(await screen.findByText(/Il file è vuoto/)).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Importa' })).toBeDisabled()
  })

  it('keeps the preview and says so when the import fails', async () => {
    const { data } = await setUp()
    data.apply = () => Promise.reject(new Error('disk'))
    await pick()

    await fireEvent.press(await screen.findByRole('button', { name: 'Importa' }))

    expect(await screen.findByText(/i dati sono rimasti come prima/)).toBeOnTheScreen()
    expect(screen.getByText('Brani nuovi (1)')).toBeOnTheScreen()
  })

  it('goes back without importing', async () => {
    const { onCancel } = await setUp()

    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle impostazioni' }))
    await pick()
    await fireEvent.press(await screen.findByRole('button', { name: 'Annulla' }))

    expect(onCancel).toHaveBeenCalledTimes(2)
  })
})

import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Alert } from 'react-native'

import { EMPTY_SONG } from '../brani/song'
import { createMemorySongRepository } from '../brani/test/memorySongRepository'
import type { SetlistItem } from './scalette.types'
import { SetlistScreen } from './SetlistScreen'
import { createMemorySetlistRepository } from './test/memorySetlistRepository'

const ITEMS: SetlistItem[] = [
  { kind: 'song', songId: 1 },
  { kind: 'separator', label: 'Pausa' },
  { kind: 'song', songId: 2 },
]

const renderSetlist = async (items: SetlistItem[] = ITEMS) => {
  const songs = createMemorySongRepository([
    { ...EMPTY_SONG, title: 'Lampi', bpm: 140 },
    { ...EMPTY_SONG, title: 'Zorro', bpm: 96, metre: '6/8' },
  ])
  const setlists = createMemorySetlistRepository([
    { name: 'Covo', date: '2026-12-12', venue: 'Bologna', items },
  ])
  const callbacks = {
    onEditDetails: jest.fn(),
    onAddSongs: jest.fn(),
    onDuplicated: jest.fn(),
    onDeleted: jest.fn(),
    onBack: jest.fn(),
    onStartLive: jest.fn(),
    onShare: jest.fn(() => Promise.resolve()),
  }
  await render(
    <SetlistScreen {...callbacks} reloadKey={0} setlistId={1} setlists={setlists} songs={songs} />,
  )
  await screen.findByText('Covo')
  return { setlists, ...callbacks }
}

const itemsOf = (setlists: ReturnType<typeof createMemorySetlistRepository>) =>
  setlists.setlists()[0]?.items

const action = async (label: string, actionName: string) => {
  await fireEvent(screen.getByLabelText(label), 'accessibilityAction', { nativeEvent: { actionName } })
}

describe('SetlistScreen', () => {
  it('shows the details and the items, numbering only the songs', async () => {
    await renderSetlist()

    expect(screen.getByText('12 dicembre 2026 · Bologna')).toBeOnTheScreen()
    expect(screen.getByLabelText('1. Lampi, 140 · 4/4')).toBeOnTheScreen()
    expect(screen.getByLabelText('Separatore: Pausa')).toBeOnTheScreen()
    expect(screen.getByLabelText('2. Zorro, 96 · 6/8')).toBeOnTheScreen()
  })

  it('offers only the moves that make sense', async () => {
    await renderSetlist()

    const names = (label: string) => (screen.getByLabelText(label).props.accessibilityActions as
      { name: string }[]).map((entry) => entry.name)
    expect(names('1. Lampi, 140 · 4/4')).toEqual(['moveDown', 'remove'])
    expect(names('Separatore: Pausa')).toEqual(['moveUp', 'moveDown', 'remove'])
    expect(names('2. Zorro, 96 · 6/8')).toEqual(['moveUp', 'remove'])
  })

  it('moves an item with the accessible actions and saves at once', async () => {
    const { setlists } = await renderSetlist()

    await action('2. Zorro, 96 · 6/8', 'moveUp')

    expect(itemsOf(setlists)).toEqual([ITEMS[0], ITEMS[2], ITEMS[1]])
    expect(screen.getByLabelText('2. Zorro, 96 · 6/8')).toBeOnTheScreen()
    await action('Separatore: Pausa', 'moveUp')
    await action('1. Lampi, 140 · 4/4', 'moveDown')
    expect(itemsOf(setlists)).toEqual([ITEMS[1], ITEMS[0], ITEMS[2]])
  })

  it('removes an item with its button or the accessible action', async () => {
    const { setlists } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Togli Pausa' }))
    await action('1. Lampi, 140 · 4/4', 'remove')

    expect(itemsOf(setlists)).toEqual([ITEMS[2]])
    expect(screen.getByLabelText('1. Zorro, 96 · 6/8')).toBeOnTheScreen()
  })

  it('adds ready-made and custom separators', async () => {
    const { setlists } = await renderSetlist([])

    expect(screen.getByText(/Ancora nessun brano/)).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: '+ Separatore' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi il separatore Bis' }))
    expect(screen.getByRole('button', { name: 'Aggiungi questa etichetta' })).toBeDisabled()
    await fireEvent.changeText(screen.getByLabelText('Etichetta del separatore'), ' Acustico ')
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi questa etichetta' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Chiudi' }))

    expect(itemsOf(setlists)).toEqual([
      { kind: 'separator', label: 'Bis' },
      { kind: 'separator', label: 'Acustico' },
    ])
    expect(screen.queryByLabelText('Etichetta del separatore')).toBeNull()
  })

  it('puts the items back and says so when saving fails', async () => {
    const { setlists } = await renderSetlist()
    setlists.setItems = () => Promise.reject(new Error('disk'))

    await fireEvent.press(screen.getByRole('button', { name: 'Togli Pausa' }))

    expect(await screen.findByText('Non riesco a salvare la scaletta. Riprova.')).toBeOnTheScreen()
    expect(screen.getByLabelText('Separatore: Pausa')).toBeOnTheScreen()
  })

  it('opens the details and the song picker', async () => {
    const { onEditDetails, onAddSongs } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Modifica dati' }))
    await fireEvent.press(screen.getByRole('button', { name: '+ Aggiungi brani' }))

    expect(onEditDetails).toHaveBeenCalled()
    expect(onAddSongs).toHaveBeenCalled()
  })

  it('goes back to the setlists', async () => {
    const { onBack } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle scalette' }))

    expect(onBack).toHaveBeenCalled()
  })

  it('starts the Live', async () => {
    const { onStartLive } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Avvia live' }))

    expect(onStartLive).toHaveBeenCalled()
  })

  it('offers no Live without songs', async () => {
    const { onStartLive } = await renderSetlist([{ kind: 'separator', label: 'Pausa' }])

    expect(screen.getByRole('button', { name: 'Avvia live' })).toBeDisabled()
    expect(screen.getByText('Per il live serve almeno un brano.')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Avvia live' }))
    expect(onStartLive).not.toHaveBeenCalled()
  })

  it('shares the setlist, and says so when it fails', async () => {
    const { onShare } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Condividi' }))
    expect(onShare).toHaveBeenCalled()
    expect(screen.queryByText(/condividere/)).toBeNull()

    onShare.mockReturnValueOnce(Promise.reject(new Error('no app')))
    await fireEvent.press(screen.getByRole('button', { name: 'Condividi' }))
    expect(await screen.findByText('Non riesco a condividere la scaletta. Riprova.')).toBeOnTheScreen()
  })

  it('duplicates the setlist', async () => {
    const { setlists, onDuplicated } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Duplica' }))

    expect(onDuplicated).toHaveBeenCalledWith(2)
    expect(setlists.setlists()[1]).toEqual(expect.objectContaining({
      name: 'Covo (copia)', date: null, items: ITEMS,
    }))
  })

  it('deletes the setlist after confirmation', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      buttons?.find((button) => button.style === 'destructive')?.onPress?.()
    })
    const { setlists, onDeleted } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Elimina scaletta' }))
    await act(async () => {
      await Promise.resolve()
    })

    expect(alert).toHaveBeenCalledWith('Eliminare la scaletta?', expect.stringContaining('I brani restano'), expect.anything())
    expect(setlists.setlists()).toEqual([])
    expect(onDeleted).toHaveBeenCalled()
  })

  it('says so when duplicating or deleting fails', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      buttons?.find((button) => button.style === 'destructive')?.onPress?.()
    })
    const { setlists } = await renderSetlist()
    setlists.duplicate = () => Promise.reject(new Error('disk'))
    setlists.remove = () => Promise.reject(new Error('disk'))

    await fireEvent.press(screen.getByRole('button', { name: 'Duplica' }))
    expect(await screen.findByText('Non riesco a duplicare la scaletta. Riprova.')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Elimina scaletta' }))
    expect(await screen.findByText('Non riesco a eliminare la scaletta. Riprova.')).toBeOnTheScreen()
  })

  it('says when the setlist is gone, and still goes back', async () => {
    const onBack = jest.fn()
    await render(
      <SetlistScreen
        onAddSongs={jest.fn()}
        onBack={onBack}
        onDeleted={jest.fn()}
        onStartLive={jest.fn()}
        onShare={jest.fn()}
        onDuplicated={jest.fn()}
        onEditDetails={jest.fn()}
        reloadKey={0}
        setlistId={5}
        setlists={createMemorySetlistRepository()}
        songs={createMemorySongRepository()}
      />,
    )

    expect(await screen.findByText(/non c'è più/)).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle scalette' }))
    expect(onBack).toHaveBeenCalled()
  })
})

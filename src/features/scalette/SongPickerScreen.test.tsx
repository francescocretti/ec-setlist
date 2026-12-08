import { fireEvent, render, screen } from '@testing-library/react-native'

import { EMPTY_SONG } from '../brani/song'
import { createMemorySongRepository } from '../brani/test/memorySongRepository'
import { SongPickerScreen } from './SongPickerScreen'
import { createMemorySetlistRepository } from './test/memorySetlistRepository'

const setUp = async () => {
  const songs = createMemorySongRepository([
    { ...EMPTY_SONG, title: 'Zorro', bpm: 96 },
    { ...EMPTY_SONG, title: 'Lampi', bpm: 140 },
    { ...EMPTY_SONG, title: 'Perché no' },
  ])
  const setlists = createMemorySetlistRepository([
    { name: 'Covo', date: null, venue: '', items: [{ kind: 'separator', label: 'Pausa' }, { kind: 'song', songId: 2 }] },
  ])
  const onNewSong = jest.fn()
  const onDone = jest.fn()
  const props = { setlists, songs, setlistId: 1, onNewSong, onDone }
  const view = await render(<SongPickerScreen {...props} reloadKey={0} />)
  await screen.findByText('Zorro')
  return { songs, setlists, onNewSong, onDone, props, view }
}

describe('SongPickerScreen', () => {
  it('marks the songs already in the setlist and does not let them be picked', async () => {
    await setUp()

    const lampi = screen.getByRole('checkbox', { name: 'Lampi, 140 · 4/4, già in scaletta' })
    expect(lampi).toBeChecked()
    expect(lampi).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Aggiungi (0)' })).toBeDisabled()
  })

  it('adds the ticked songs at the end, in alphabetical order', async () => {
    const { setlists, onDone } = await setUp()

    await fireEvent.press(screen.getByRole('checkbox', { name: /^Zorro/ }))
    await fireEvent.press(screen.getByRole('checkbox', { name: /^Perché no/ }))
    await fireEvent.press(screen.getByRole('checkbox', { name: /^Zorro/ }))
    await fireEvent.press(screen.getByRole('checkbox', { name: /^Zorro/ }))
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi (2)' }))
    await screen.findByRole('button', { name: 'Aggiungi (2)' })

    expect(setlists.setlists()[0]?.items).toEqual([
      { kind: 'separator', label: 'Pausa' },
      { kind: 'song', songId: 2 },
      { kind: 'song', songId: 3 },
      { kind: 'song', songId: 1 },
    ])
    expect(onDone).toHaveBeenCalled()
  })

  it('searches by title', async () => {
    await setUp()

    await fireEvent.changeText(screen.getByLabelText('Cerca brano'), 'perche')

    expect(screen.getByText('Perché no')).toBeOnTheScreen()
    expect(screen.queryByText('Zorro')).toBeNull()
    await fireEvent.changeText(screen.getByLabelText('Cerca brano'), 'zzz')
    expect(screen.getByText('Nessun brano con questo titolo.')).toBeOnTheScreen()
  })

  it('ticks a song created on the fly when it comes back', async () => {
    const { songs, onNewSong, props, view } = await setUp()

    await fireEvent.press(screen.getByRole('button', { name: '+ Nuovo brano' }))
    expect(onNewSong).toHaveBeenCalled()
    await songs.create({ ...EMPTY_SONG, title: 'Nuova', bpm: 100 })
    await view.rerender(<SongPickerScreen {...props} reloadKey={1} />)

    expect(await screen.findByRole('checkbox', { name: /^Nuova/ })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Aggiungi (1)' })).toBeOnTheScreen()
  })

  it('stays and says so when adding fails', async () => {
    const { setlists, onDone } = await setUp()
    setlists.setItems = () => Promise.reject(new Error('disk'))

    await fireEvent.press(screen.getByRole('checkbox', { name: /^Zorro/ }))
    await fireEvent.press(screen.getByRole('button', { name: 'Aggiungi (1)' }))

    expect(await screen.findByText('Non riesco a salvare la scaletta. Riprova.')).toBeOnTheScreen()
    expect(onDone).not.toHaveBeenCalled()
  })

  it.each(['Annulla', 'Torna alla scaletta'])('leaves with %s without adding', async (name) => {
    const { setlists, onDone } = await setUp()

    await fireEvent.press(screen.getByRole('checkbox', { name: /^Zorro/ }))
    await fireEvent.press(screen.getByRole('button', { name }))

    expect(setlists.setlists()[0]?.items).toHaveLength(2)
    expect(onDone).toHaveBeenCalled()
  })

  it('invites to create a song when the archive is empty', async () => {
    await render(
      <SongPickerScreen
        onDone={jest.fn()}
        onNewSong={jest.fn()}
        reloadKey={0}
        setlistId={1}
        setlists={createMemorySetlistRepository([{ name: 'Covo', date: null, venue: '' }])}
        songs={createMemorySongRepository()}
      />,
    )

    expect(await screen.findByText(/L'archivio è vuoto/)).toBeOnTheScreen()
  })

  it('says when the setlist is gone', async () => {
    await render(
      <SongPickerScreen
        onDone={jest.fn()}
        onNewSong={jest.fn()}
        reloadKey={0}
        setlistId={1}
        setlists={createMemorySetlistRepository()}
        songs={createMemorySongRepository()}
      />,
    )

    expect(await screen.findByText(/non c'è più/)).toBeOnTheScreen()
  })
})

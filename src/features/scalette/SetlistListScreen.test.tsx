import { fireEvent, render, screen } from '@testing-library/react-native'

import { SetlistListScreen } from './SetlistListScreen'
import type { SetlistRepository } from './setlistRepository'
import { createMemorySetlistRepository } from './test/memorySetlistRepository'

const renderList = async (repository: SetlistRepository) => {
  const onOpen = jest.fn()
  const onCreate = jest.fn()
  const onLive = jest.fn()
  const onSettings = jest.fn()
  await render(
    <SetlistListScreen
      onCreate={onCreate}
      onLive={onLive}
      onOpen={onOpen}
      onSettings={onSettings}
      reloadKey={0}
      repository={repository}
    />,
  )
  return { onOpen, onCreate, onLive, onSettings }
}

describe('SetlistListScreen', () => {
  it('opens the settings from the gear', async () => {
    const { onSettings } = await renderList(createMemorySetlistRepository())

    await fireEvent.press(screen.getByRole('button', { name: 'Impostazioni' }))

    expect(onSettings).toHaveBeenCalled()
  })

  it('goes to the Live', async () => {
    const { onLive } = await renderList(createMemorySetlistRepository())

    await fireEvent.press(screen.getByRole('button', { name: 'Vai al live' }))

    expect(onLive).toHaveBeenCalled()
  })

  it('invites to prepare the first setlist', async () => {
    await renderList(createMemorySetlistRepository())

    expect(await screen.findByText(/Nessuna scaletta/)).toBeOnTheScreen()
  })

  it('lists the latest first, with date, venue and number of songs', async () => {
    await renderList(createMemorySetlistRepository([
      { name: 'Prove', date: null, venue: '' },
      {
        name: 'Covo',
        date: '2026-12-12',
        venue: 'Bologna',
        items: [{ kind: 'song', songId: 1 }, { kind: 'separator', label: 'Bis' }],
      },
      { name: 'Estragon', date: '2026-11-07', venue: '', items: [{ kind: 'song', songId: 1 }, { kind: 'song', songId: 2 }] },
    ]))

    const rows = await screen.findAllByRole('button', { name: /bran/ })
    expect(rows.map((row) => row.props.accessibilityLabel as string)).toEqual([
      'Covo, 12 dicembre 2026 · Bologna, 1 brano',
      'Estragon, 7 novembre 2026, 2 brani',
      'Prove, 0 brani',
    ])
  })

  it('opens a setlist and starts a new one', async () => {
    const { onOpen, onCreate } = await renderList(
      createMemorySetlistRepository([{ name: 'Covo', date: null, venue: '' }]),
    )

    await fireEvent.press(await screen.findByRole('button', { name: /^Covo/ }))
    await fireEvent.press(screen.getByRole('button', { name: 'Nuova scaletta' }))

    expect(onOpen).toHaveBeenCalledWith(1)
    expect(onCreate).toHaveBeenCalled()
  })

  it('tells the user when the setlists cannot be read', async () => {
    const repository = createMemorySetlistRepository()
    repository.list = () => Promise.reject(new Error('disk'))

    await renderList(repository)

    expect(await screen.findByText('Non riesco a leggere le scalette.')).toBeOnTheScreen()
  })
})

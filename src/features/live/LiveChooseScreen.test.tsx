import { fireEvent, render, screen } from '@testing-library/react-native'

import { createMemorySetlistRepository } from '../scalette/test/memorySetlistRepository'
import { LiveChooseScreen } from './LiveChooseScreen'

describe('LiveChooseScreen', () => {
  it('offers only the setlists with songs', async () => {
    const repository = createMemorySetlistRepository([
      { name: 'Covo', date: '2026-12-12', venue: 'Bologna', items: [{ kind: 'song', songId: 1 }] },
      { name: 'Vuota', date: null, venue: '' },
    ])
    const onChoose = jest.fn()
    await render(
      <LiveChooseScreen onCancel={jest.fn()} onChoose={onChoose} repository={repository} />,
    )

    await fireEvent.press(await screen.findByRole('button', { name: /^Covo, 12 dicembre 2026/ }))

    expect(onChoose).toHaveBeenCalledWith(1)
    expect(screen.queryByText('Vuota')).toBeNull()
  })

  it('says when no setlist can go on stage, and goes back', async () => {
    const onCancel = jest.fn()
    await render(
      <LiveChooseScreen
        onCancel={onCancel}
        onChoose={jest.fn()}
        repository={createMemorySetlistRepository([{ name: 'Vuota', date: null, venue: '' }])}
      />,
    )

    expect(await screen.findByText(/Nessuna scaletta con brani/)).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Torna a Modifica' }))
    expect(onCancel).toHaveBeenCalled()
  })

  it('says when the setlists cannot be read', async () => {
    const repository = createMemorySetlistRepository()
    repository.list = () => Promise.reject(new Error('disk'))
    await render(
      <LiveChooseScreen onCancel={jest.fn()} onChoose={jest.fn()} repository={repository} />,
    )

    expect(await screen.findByText('Non riesco a leggere le scalette.')).toBeOnTheScreen()
  })
})

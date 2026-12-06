import { fireEvent, render, screen } from '@testing-library/react-native'

import { LiveSetlistScreen } from './LiveSetlistScreen'
import { COVO } from './test/liveFixtures'

const renderSetlist = async (position = 1) => {
  const onOpen = jest.fn()
  const onExit = jest.fn()
  await render(
    <LiveSetlistScreen onExit={onExit} onOpen={onOpen} position={position} setlist={COVO} />,
  )
  return { onOpen, onExit }
}

describe('LiveSetlistScreen', () => {
  it('lists every item, numbering the songs, and marks the current one', async () => {
    await renderSetlist(1)

    expect(screen.getByRole('header', { name: 'Covo' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: '1. Nero su nero, 120 BPM · 4/4' }))
      .not.toBeSelected()
    expect(screen.getByRole('button', { name: '2. Lampi, 140 BPM · 4/4' })).toBeSelected()
    expect(screen.getByRole('button', { name: 'Separatore: Pausa' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: '3. Ballata, BPM non impostato · 4/4' }))
      .toBeOnTheScreen()
  })

  it('opens any item with a tap', async () => {
    const { onOpen } = await renderSetlist()

    await fireEvent.press(screen.getByRole('button', { name: 'Separatore: Pausa' }))

    expect(onOpen).toHaveBeenCalledWith(2)
  })

  it('leaves only when "Esci" is held, and says how on a tap', async () => {
    const { onExit } = await renderSetlist()
    const exit = screen.getByRole('button', { name: 'Esci dal live' })

    await fireEvent.press(exit)
    expect(onExit).not.toHaveBeenCalled()
    expect(screen.getByText('Tieni premuto')).toBeOnTheScreen()

    await fireEvent(exit, 'pressIn')
    await fireEvent(exit, 'longPress')
    await fireEvent(exit, 'pressOut')
    expect(onExit).toHaveBeenCalled()
  })
})

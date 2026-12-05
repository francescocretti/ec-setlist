import { fireEvent, render, screen } from '@testing-library/react-native'

import { BpmField } from './BpmField'

const setUp = async (bpm: number | null, times: number[] = []) => {
  const onChange = jest.fn()
  const clock = [...times]
  await render(<BpmField bpm={bpm} now={() => clock.shift() ?? 0} onChange={onChange} />)
  return onChange
}

describe('BpmField', () => {
  it('steps the BPM within 30 and 300', async () => {
    const onChange = await setUp(298)

    await fireEvent.press(screen.getByRole('button', { name: 'Aumenta di 5 BPM' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Diminuisci di 1 BPM' }))

    expect(onChange.mock.calls).toEqual([[300], [297]])
  })

  it('proposes the tapped BPM from the fourth tap', async () => {
    const onChange = await setUp(120, [0, 500, 1000, 1500])
    const tap = screen.getByRole('button', { name: 'Batti il tempo' })

    await fireEvent.press(tap)
    await fireEvent.press(tap)
    await fireEvent.press(tap)
    expect(onChange).not.toHaveBeenCalled()
    await fireEvent.press(tap)

    expect(onChange).toHaveBeenCalledWith(120)
  })

  it('switches between a BPM and no BPM', async () => {
    const onChange = await setUp(140)

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Senza BPM' }))

    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('shows a song without BPM and gives it 120 on the first step', async () => {
    const onChange = await setUp(null)

    expect(screen.getByLabelText('Senza BPM', { exact: true })).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Aumenta di 1 BPM' }))

    expect(onChange).toHaveBeenCalledWith(120)
  })
})

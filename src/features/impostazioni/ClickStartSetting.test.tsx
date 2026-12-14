import { fireEvent, render, screen } from '@testing-library/react-native'

import { ClickStartSetting } from './ClickStartSetting'
import type { SettingsRepository } from './settingsRepository'
import { createMemorySettingsRepository } from './test/memorySettingsRepository'

const radio = (name: string) => screen.findByRole('radio', { name })

describe('ClickStartSetting', () => {
  it('shows the saved choice', async () => {
    await render(
      <ClickStartSetting repository={createMemorySettingsRepository({ clickStart: 'pulsante' })} />,
    )

    expect(await radio('Col pulsante')).toBeChecked()
    expect(await radio('Subito')).not.toBeChecked()
    expect(screen.getByText('Parte solo toccando il pulsante del brano.')).toBeOnTheScreen()
  })

  it('starts the click with the song when nothing was chosen, and saves a new choice', async () => {
    const repository = createMemorySettingsRepository()
    await render(<ClickStartSetting repository={repository} />)
    expect(await radio('Subito')).toBeChecked()

    await fireEvent.press(await radio('Col pulsante'))

    expect(await radio('Col pulsante')).toBeChecked()
    expect(repository.current()).toEqual({ clickStart: 'pulsante' })
  })

  it('goes back to the saved choice and says so when saving fails', async () => {
    const repository: SettingsRepository = {
      get: () => Promise.resolve({ clickStart: 'subito' }),
      save: () => Promise.reject(new Error('disk')),
    }
    await render(<ClickStartSetting repository={repository} />)

    await fireEvent.press(await radio('Col pulsante'))

    expect(await screen.findByText('Non riesco a salvare la scelta. Riprova.')).toBeOnTheScreen()
    expect(await radio('Subito')).toBeChecked()
  })
})

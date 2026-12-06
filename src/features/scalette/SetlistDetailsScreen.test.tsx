import { fireEvent, render, screen } from '@testing-library/react-native'

import type { PickDate } from '../../ui/pickDate'
import type { SetlistDetails } from './scalette.types'
import { SetlistDetailsScreen } from './SetlistDetailsScreen'
import { createMemorySetlistRepository } from './test/memorySetlistRepository'

const COVO: SetlistDetails = { name: 'Covo', date: '2026-12-12', venue: 'Bologna' }

const renderForm = async (
  setlistId: number | null,
  pickDate: PickDate = () => Promise.resolve(null),
) => {
  const repository = createMemorySetlistRepository([COVO])
  const onDone = jest.fn()
  await render(
    <SetlistDetailsScreen
      onDone={onDone}
      pickDate={pickDate}
      repository={repository}
      setlistId={setlistId}
    />,
  )
  if (setlistId !== null) {
    await screen.findByDisplayValue('Covo')
  }
  return { repository, onDone }
}

const press = async (name: string | RegExp) => {
  await fireEvent.press(screen.getByRole('button', { name }))
}

describe('SetlistDetailsScreen', () => {
  it('creates a setlist with name, date and venue', async () => {
    const pickDate = jest.fn<ReturnType<PickDate>, Parameters<PickDate>>(
      () => Promise.resolve(new Date(2027, 0, 9)),
    )
    const { repository, onDone } = await renderForm(null, pickDate)

    await fireEvent.changeText(screen.getByLabelText('Nome'), ' Estragon ')
    await press('Scegli la data')
    await fireEvent.changeText(screen.getByLabelText('Luogo'), 'Bologna')
    await press('Crea')

    const created = repository.setlists()[1]
    expect(created).toEqual(expect.objectContaining({
      name: 'Estragon', date: '2027-01-09', venue: 'Bologna', items: [],
    }))
    expect(onDone).toHaveBeenCalledWith(created)
  })

  it('requires a name', async () => {
    const { repository, onDone } = await renderForm(null)

    await press('Crea')

    expect(screen.getByText('Il nome è obbligatorio.')).toBeOnTheScreen()
    expect(repository.setlists()).toHaveLength(1)
    expect(onDone).not.toHaveBeenCalled()
  })

  it('edits the details and removes the date', async () => {
    const { repository, onDone } = await renderForm(1)

    expect(screen.getByRole('button', { name: 'Data: 12 dicembre 2026. Cambia' })).toBeOnTheScreen()
    await press('Togli la data')
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Covo Club')
    await press('Salva')

    expect(repository.setlists()[0]).toEqual(expect.objectContaining({
      name: 'Covo Club', date: null, venue: 'Bologna',
    }))
    expect(onDone).toHaveBeenCalled()
  })

  it('opens the date dialog on the current date and keeps it when dismissed', async () => {
    const pickDate = jest.fn<ReturnType<PickDate>, Parameters<PickDate>>(
      () => Promise.resolve(null),
    )
    await renderForm(1, pickDate)

    await press(/^Data:/)

    expect(pickDate).toHaveBeenCalledWith(new Date(2026, 11, 12))
    expect(screen.getByText('12 dicembre 2026')).toBeOnTheScreen()
  })

  it('cancels without saving', async () => {
    const { repository, onDone } = await renderForm(1)

    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Altro')
    await press('Annulla')

    expect(repository.setlists()[0]?.name).toBe('Covo')
    expect(onDone).toHaveBeenCalledWith(null)
  })

  it('says so when saving fails', async () => {
    const { repository, onDone } = await renderForm(1)
    repository.updateDetails = () => Promise.reject(new Error('disk'))

    await press('Salva')

    expect(await screen.findByText('Non riesco a salvare la scaletta. Riprova.')).toBeOnTheScreen()
    expect(onDone).not.toHaveBeenCalled()
  })

  it('says when the setlist is gone', async () => {
    const repository = createMemorySetlistRepository()
    const onDone = jest.fn()
    await render(
      <SetlistDetailsScreen
        onDone={onDone}
        pickDate={() => Promise.resolve(null)}
        repository={repository}
        setlistId={4}
      />,
    )

    await fireEvent.press(await screen.findByRole('button', { name: 'Torna alla scaletta' }))

    expect(onDone).toHaveBeenCalledWith(null)
  })

  it('goes back to the setlists from a new one, without saving', async () => {
    const repository = createMemorySetlistRepository()
    const onDone = jest.fn()
    await render(
      <SetlistDetailsScreen
        onDone={onDone}
        pickDate={() => Promise.resolve(null)}
        repository={repository}
        setlistId={null}
      />,
    )

    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Covo')
    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle scalette' }))

    expect(onDone).toHaveBeenCalledWith(null)
    expect(await repository.list()).toEqual([])
  })
})

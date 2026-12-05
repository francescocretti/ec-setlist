import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Alert, AppState, type AppStateStatus } from 'react-native'

import type { MetronomeListener, MetronomePort } from '../metronomo/metronomePort'
import type { SongDraft } from './brani.types'
import { createMemorySongRepository } from './test/memorySongRepository'
import { EMPTY_SONG } from './song'
import { SongFormScreen } from './SongFormScreen'

const LAMPI: SongDraft = { ...EMPTY_SONG, title: 'Lampi', bpm: 140, notes: 'Drop D' }

const createFakeMetronome = () => {
  let listener: MetronomeListener | null = null
  const metronome = {
    start: jest.fn(() => true),
    update: jest.fn(() => true),
    stop: jest.fn(),
    getStats: jest.fn(),
    subscribe: (next: MetronomeListener) => {
      listener = next
      return () => {
        listener = null
      }
    },
  }
  return { metronome: metronome as MetronomePort & typeof metronome, listener: () => listener }
}

const renderForm = async (songId: number | null, initial: SongDraft[] = []) => {
  const repository = createMemorySongRepository(initial)
  const { metronome } = createFakeMetronome()
  const onDone = jest.fn()
  await render(
    <SongFormScreen
      metronome={metronome}
      onDone={onDone}
      repository={repository}
      songId={songId}
    />,
  )
  if (songId !== null) {
    await screen.findByDisplayValue(initial[songId - 1]?.title ?? '')
  }
  return { repository, metronome, onDone }
}

const press = async (name: string | RegExp) => {
  await fireEvent.press(screen.getByRole('button', { name }))
}

describe('SongFormScreen', () => {
  it('creates a song with the values entered', async () => {
    const { repository, onDone } = await renderForm(null)

    await fireEvent.changeText(screen.getByLabelText('Titolo'), '  Lampi ')
    await press('Aumenta di 5 BPM')
    await fireEvent.press(screen.getByRole('radio', { name: '6/8' }))
    await fireEvent.press(screen.getByRole('radio', { name: 'Continuo' }))
    await fireEvent.changeText(screen.getByLabelText('Note'), 'Drop D')
    await press('Salva')

    expect(repository.songs()).toEqual([expect.objectContaining({
      title: 'Lampi', bpm: 125, metre: '6/8', clickMode: 'continuo', notes: 'Drop D',
    })])
    expect(onDone).toHaveBeenCalled()
  })

  it('refuses to save without a title', async () => {
    const { repository, onDone } = await renderForm(null)

    await press('Salva')

    expect(screen.getByText('Il titolo è obbligatorio.')).toBeOnTheScreen()
    expect(repository.songs()).toEqual([])
    expect(onDone).not.toHaveBeenCalled()
  })

  it('saves a song without BPM and offers no preview for it', async () => {
    const { repository } = await renderForm(null)

    await fireEvent.changeText(screen.getByLabelText('Titolo'), 'Ballata')
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Senza BPM' }))
    expect(screen.queryByRole('button', { name: 'Ascolta l\'anteprima' })).toBeNull()
    await press('Salva')

    expect(repository.songs()[0]?.bpm).toBeNull()
  })

  it('edits an existing song', async () => {
    const { repository, onDone } = await renderForm(1, [LAMPI])

    expect(screen.getByText('140')).toBeOnTheScreen()
    await fireEvent.changeText(screen.getByLabelText('Titolo'), 'Lampi (lenta)')
    await press('Diminuisci di 5 BPM')
    await press('Salva')

    expect(repository.songs()).toEqual([expect.objectContaining({ title: 'Lampi (lenta)', bpm: 135 })])
    expect(onDone).toHaveBeenCalled()
  })

  it('deletes a song after confirmation', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      buttons?.find((button) => button.style === 'destructive')?.onPress?.()
    })
    const { repository, onDone } = await renderForm(1, [LAMPI])

    await press('Elimina brano')

    expect(alert).toHaveBeenCalledWith('Eliminare il brano?', expect.stringContaining('Lampi'), expect.anything())
    await act(async () => {
      await Promise.resolve()
    })
    expect(repository.songs()).toEqual([])
    expect(onDone).toHaveBeenCalled()
  })

  it('says when the song is no longer in the archive', async () => {
    const repository = createMemorySongRepository()
    const { metronome } = createFakeMetronome()
    await render(
      <SongFormScreen
        metronome={metronome}
        onDone={jest.fn()}
        repository={repository}
        songId={7}
      />,
    )

    expect(await screen.findByText(/non c'è più/)).toBeOnTheScreen()
  })

  describe('preview', () => {
    it('plays the values being edited, not yet saved', async () => {
      const { metronome } = await renderForm(1, [LAMPI])

      await fireEvent.press(screen.getByRole('radio', { name: '3/4' }))
      await press('Ascolta l\'anteprima')

      expect(metronome.start).toHaveBeenCalledWith({ pulsesPerMinute: 140, accents: [2, 0, 0] }, 2)
    })

    it('sends a BPM change while playing as an update, from the next bar', async () => {
      const { metronome } = await renderForm(1, [LAMPI])

      await press('Ascolta l\'anteprima')
      await press('Aumenta di 1 BPM')

      expect(metronome.update).toHaveBeenCalledWith({ pulsesPerMinute: 141, accents: [2, 0, 0, 0] })
      expect(metronome.start).toHaveBeenCalledTimes(1)
    })

    it('restarts with the new bars when the click mode changes', async () => {
      const { metronome } = await renderForm(1, [LAMPI])

      await press('Ascolta l\'anteprima')
      await fireEvent.press(screen.getByRole('radio', { name: 'Continuo' }))

      expect(metronome.start).toHaveBeenLastCalledWith(expect.anything(), 0)
    })

    it('stops when the click is set to none', async () => {
      const { metronome } = await renderForm(1, [LAMPI])

      await press('Ascolta l\'anteprima')
      await fireEvent.press(screen.getByRole('radio', { name: 'Nessuno' }))

      expect(metronome.stop).toHaveBeenCalled()
      expect(screen.queryByRole('button', { name: /anteprima/ })).toBeNull()
    })

    it.each(['Salva', 'Annulla'])('stops on %s', async (action) => {
      const { metronome } = await renderForm(1, [LAMPI])
      await press('Ascolta l\'anteprima')
      metronome.stop.mockClear()

      await press(action)

      expect(metronome.stop).toHaveBeenCalled()
    })

    it('stops when the app goes to the background', async () => {
      let onChange: ((state: AppStateStatus) => void) | undefined
      jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, handler) => {
        onChange = handler
        return { remove: jest.fn() }
      })
      const { metronome } = await renderForm(1, [LAMPI])
      await press('Ascolta l\'anteprima')
      metronome.stop.mockClear()

      await act(() => {
        onChange?.('background')
      })

      expect(metronome.stop).toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Ascolta l\'anteprima' })).toBeOnTheScreen()
    })
  })
})

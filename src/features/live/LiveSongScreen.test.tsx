import { act, fireEvent, render, screen } from '@testing-library/react-native'

import { createFakeMetronome } from '../metronomo/test/fakeMetronome'
import { LiveSongScreen } from './LiveSongScreen'
import { COVO } from './test/liveFixtures'

// Most cases are about the button: the click waits for it.
const renderSong = async (position: number, autoStartClick = false) => {
  const fake = createFakeMetronome()
  const onMove = jest.fn()
  const onShowSetlist = jest.fn()
  const view = await render(
    <LiveSongScreen
      autoStartClick={autoStartClick}
      metronome={fake.metronome}
      onMove={onMove}
      onShowSetlist={onShowSetlist}
      position={position}
      setlist={COVO}
    />,
  )
  return { ...fake, onMove, onShowSetlist, view }
}

const press = async (name: string | RegExp) => {
  await fireEvent.press(screen.getByRole('button', { name }))
}

const titleAction = async (actionName: string) => {
  await fireEvent(screen.getByRole('header'), 'accessibilityAction', { nativeEvent: { actionName } })
}

describe('LiveSongScreen', () => {
  it('shows the song, its position and what comes next', async () => {
    await renderSong(0)

    expect(screen.getByRole('header', { name: 'Nero su nero' })).toBeOnTheScreen()
    expect(screen.getByText('120 BPM · 4/4')).toBeOnTheScreen()
    expect(screen.getByText('Parte Franz da solo, 4 giri.')).toBeOnTheScreen()
    expect(screen.getByText('1 / 3')).toBeOnTheScreen()
    expect(screen.getByText('Lampi · 140')).toBeOnTheScreen()
  })

  it('goes forward with Avanti and with the accessible actions', async () => {
    const { onMove } = await renderSong(1)

    await press('Avanti')
    await titleAction('next')
    await titleAction('previous')

    expect(onMove.mock.calls).toEqual([[2], [2], [0]])
  })

  it('offers no move past either end', async () => {
    await renderSong(0)
    const actions = () => (screen.getByRole('header').props.accessibilityActions as
      { name: string }[]).map((action) => action.name)
    expect(actions()).toEqual(['next'])
  })

  it('says "Fine" after the last song and turns Avanti off', async () => {
    const { onMove } = await renderSong(3)

    expect(screen.getByText('Fine')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Avanti' })).toBeDisabled()
    await titleAction('next')
    expect(onMove).not.toHaveBeenCalled()
  })

  it('shows a separator large, with no click', async () => {
    await renderSong(2)

    expect(screen.getByRole('header', { name: 'Pausa' })).toBeOnTheScreen()
    expect(screen.getByText('prima del 3 / 3')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: /click/i })).toBeNull()
  })

  it('has no click without a BPM, and says so', async () => {
    await renderSong(3)

    expect(screen.getByText('BPM non impostato · 4/4')).toBeOnTheScreen()
    expect(screen.queryByRole('button', { name: /click/i })).toBeNull()
  })

  it('goes back to the setlist', async () => {
    const { onShowSetlist } = await renderSong(0)

    await press('Torna alla scaletta')

    expect(onShowSetlist).toHaveBeenCalled()
  })

  describe('click', () => {
    it('waits for the button when told so, then plays the count-in of the song', async () => {
      const { metronome } = await renderSong(0)
      expect(metronome.start).not.toHaveBeenCalled()

      await press('Avvia il CLICK · Attacco ×2')

      expect(metronome.start)
        .toHaveBeenCalledWith({ pulsesPerMinute: 120, accents: [2, 0, 0, 0] }, 2)
      expect(screen.getByText('■ FERMA')).toBeOnTheScreen()
    })

    it('plays a continuous click until stopped with the same button', async () => {
      const { metronome } = await renderSong(1)

      await press('Avvia il CLICK · Continuo')
      await press('Ferma il click')

      expect(metronome.start).toHaveBeenCalledWith(expect.anything(), 0)
      expect(metronome.stop).toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Avvia il CLICK · Continuo' })).toBeOnTheScreen()
    })

    it('stops when the song changes', async () => {
      const { metronome, view } = await renderSong(0)
      await press('Avvia il CLICK · Attacco ×2')
      metronome.stop.mockClear()

      await view.rerender(
        <LiveSongScreen
          autoStartClick={false}
          metronome={metronome}
          onMove={jest.fn()}
          onShowSetlist={jest.fn()}
          position={1}
          setlist={COVO}
        />,
      )

      expect(metronome.stop).toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Avvia il CLICK · Continuo' })).toBeOnTheScreen()
    })

    describe('starting as soon as the song opens (RF-37)', () => {
      it('plays the count-in of the song, then the button stops it', async () => {
        const { metronome } = await renderSong(0, true)

        expect(metronome.start)
          .toHaveBeenCalledWith({ pulsesPerMinute: 120, accents: [2, 0, 0, 0] }, 2)
        expect(metronome.start).toHaveBeenCalledTimes(1)

        await press('Ferma il click')

        expect(metronome.stop).toHaveBeenCalled()
        expect(screen.getByRole('button', { name: 'Avvia il CLICK · Attacco ×2' }))
          .toBeOnTheScreen()
      })

      it('plays a continuous click too', async () => {
        const { metronome } = await renderSong(1, true)

        expect(metronome.start).toHaveBeenCalledWith(expect.anything(), 0)
        expect(screen.getByRole('button', { name: 'Ferma il click' })).toBeOnTheScreen()
      })

      it('stops the click of the song before and starts the next one', async () => {
        const { metronome, view } = await renderSong(0, true)
        const calls: string[] = []
        metronome.stop.mockImplementation(() => calls.push('stop'))
        metronome.start.mockImplementation(() => {
          calls.push('start')
          return true
        })

        await view.rerender(
          <LiveSongScreen
            autoStartClick
            metronome={metronome}
            onMove={jest.fn()}
            onShowSetlist={jest.fn()}
            position={1}
            setlist={COVO}
          />,
        )

        expect(calls).toEqual(['stop', 'start'])
        expect(metronome.start).toHaveBeenLastCalledWith(expect.anything(), 0)
      })

      it.each([
        ['a separator', 2],
        ['a song without a BPM', 3],
      ])('starts nothing for %s', async (_name, position) => {
        const { metronome } = await renderSong(position, true)

        expect(metronome.start).not.toHaveBeenCalled()
      })
    })

    it('stops and says so when the headphones are unplugged', async () => {
      const { listener } = await renderSong(1)
      await press('Avvia il CLICK · Continuo')

      await act(() => {
        listener()?.onInterrupted()
      })

      expect(screen.getByText('Cuffia scollegata: click fermato.')).toBeOnTheScreen()
      expect(screen.getByRole('button', { name: 'Avvia il CLICK · Continuo' })).toBeOnTheScreen()
    })

    it('says so when the audio does not start', async () => {
      const { metronome } = await renderSong(0)
      metronome.start.mockReturnValue(false)

      await press('Avvia il CLICK · Attacco ×2')

      expect(screen.getByText('Il click non è partito. Riprova.')).toBeOnTheScreen()
    })

    it('goes back to idle when the count-in ends', async () => {
      const { listener } = await renderSong(0)
      await press('Avvia il CLICK · Attacco ×2')

      await act(() => {
        listener()?.onEnded()
      })

      expect(screen.getByRole('button', { name: 'Avvia il CLICK · Attacco ×2' })).toBeOnTheScreen()
    })
  })
})

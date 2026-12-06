import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { AccessibilityInfo } from 'react-native'

import type { MetronomeListener, MetronomePort, MetronomeStats } from '../metronomo/metronomePort'
import type { ClickPattern } from '../metronomo/metronomo.types'
import { ProvaMetronomoScreen } from './ProvaMetronomoScreen'

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }))

const STATS: MetronomeStats = {
  beats: 0,
  lastDeviationMs: 0,
  maxDeviationMs: 0,
  elapsedSeconds: 0,
  xruns: 0,
  outputLatencyMs: 12,
  sampleRate: 48000,
  framesPerBurst: 96,
  lowLatency: true,
  exclusive: true,
  timestamped: true,
}

type FakeMetronome = MetronomePort & {
  start: jest.Mock
  update: jest.Mock
  stop: jest.Mock
  emit: () => MetronomeListener
}

const createFakeMetronome = (startResult = true, updateResult = true): FakeMetronome => {
  let listener: MetronomeListener | null = null
  return {
    start: jest.fn(() => startResult),
    update: jest.fn(() => updateResult),
    stop: jest.fn(),
    getStats: () => STATS,
    subscribe: (next) => {
      listener = next
      return () => {
        listener = null
      }
    },
    emit: () => {
      if (listener === null) {
        throw new Error('not subscribed')
      }
      return listener
    },
  }
}

const FOUR_FOUR: ClickPattern = { pulsesPerMinute: 120, accents: [2, 0, 0, 0] }
const THREE_FOUR: ClickPattern = { pulsesPerMinute: 120, accents: [2, 0, 0] }

const press = async (name: string | RegExp) => {
  await fireEvent.press(screen.getByRole('button', { name }))
}

describe('ProvaMetronomoScreen', () => {
  it('starts a 2-bar count-in of 4/4 at 120 BPM by default', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await press('Avvia il click')

    expect(metronome.start).toHaveBeenCalledWith({ pulsesPerMinute: 120, accents: [2, 0, 0, 0] }, 2)
    expect(screen.getByRole('button', { name: 'Ferma il click' })).toBeOnTheScreen()
  })

  it('runs continuously when Continuo is chosen', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await fireEvent.press(screen.getByRole('radio', { name: 'Continuo' }))
    await press('Avvia il click')

    expect(metronome.start).toHaveBeenCalledWith(expect.anything(), 0)
  })

  it('sends a BPM change while playing as an update, without restarting', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await press('Avvia il click')
    await press('Aumenta di 5 BPM')

    expect(metronome.update).toHaveBeenCalledWith({ pulsesPerMinute: 125, accents: [2, 0, 0, 0] })
    expect(metronome.start).toHaveBeenCalledTimes(1)
  })

  it('sends a metre change while playing as an update, without restarting', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await press('Avvia il click')
    await fireEvent.press(screen.getByRole('radio', { name: '3/4' }))

    expect(metronome.update).toHaveBeenCalledWith({ pulsesPerMinute: 120, accents: [2, 0, 0] })
    expect(metronome.start).toHaveBeenCalledTimes(1)
  })

  it('restarts with the new bars when the mode changes while playing', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await press('Avvia il click')
    await fireEvent.press(screen.getByRole('radio', { name: 'Continuo' }))

    expect(metronome.start).toHaveBeenCalledTimes(2)
    expect(metronome.start).toHaveBeenLastCalledWith(expect.anything(), 0)
    expect(metronome.update).not.toHaveBeenCalled()
  })

  it('stops and says so when the engine refuses a change while playing', async () => {
    const metronome = createFakeMetronome(true, false)
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await press('Avvia il click')
    await press('Aumenta di 5 BPM')

    expect(metronome.stop).toHaveBeenCalled()
    expect(screen.getByText(/cambio non è stato applicato/)).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Avvia il click' })).toBeOnTheScreen()
  })

  it('offers the 6/8 variants and plays every eighth by default', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await fireEvent.press(screen.getByRole('radio', { name: '6/8' }))
    expect(screen.getByRole('radio', { name: 'Semiminima puntata ♩.' })).toBeOnTheScreen()
    await press('Avvia il click')

    expect(metronome.start)
      .toHaveBeenCalledWith({ pulsesPerMinute: 240, accents: [2, 0, 0, 1, 0, 0] }, 2)
  })

  it('shows the sounding beat and returns to idle when the count-in ends', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)
    await press('Avvia il click')

    await act(() => {
      metronome.emit().onBeat({ bar: 0, pulseInBar: 1, accent: 0, pattern: FOUR_FOUR })
    })
    expect(screen.getByLabelText('Battito 2 di 4, normale')).toBeOnTheScreen()

    await act(() => {
      metronome.emit().onEnded()
    })
    expect(screen.getByRole('button', { name: 'Avvia il click' })).toBeOnTheScreen()
  })

  it('draws the bar that is sounding until a metre change reaches the bar line', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)
    await press('Avvia il click')
    await act(() => {
      metronome.emit().onBeat({ bar: 0, pulseInBar: 2, accent: 0, pattern: FOUR_FOUR })
    })

    await fireEvent.press(screen.getByRole('radio', { name: '3/4' }))
    await act(() => {
      metronome.emit().onBeat({ bar: 0, pulseInBar: 3, accent: 0, pattern: FOUR_FOUR })
    })
    expect(screen.getByLabelText('Battito 4 di 4, normale')).toBeOnTheScreen()

    await act(() => {
      metronome.emit().onBeat({ bar: 1, pulseInBar: 0, accent: 2, pattern: THREE_FOUR })
    })
    expect(screen.getByLabelText('Battito 1 di 3, accento forte')).toBeOnTheScreen()
  })

  it('ignores a beat that arrives after Stop', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)
    await press('Avvia il click')
    await press('Ferma il click')

    await act(() => {
      metronome.emit().onBeat({ bar: 0, pulseInBar: 1, accent: 0, pattern: FOUR_FOUR })
    })

    expect(screen.getByLabelText('4 battiti per battuta, accento forte su 1')).toBeOnTheScreen()
  })

  it('tells the user when the audio output is lost', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)
    await press('Avvia il click')

    await act(() => {
      metronome.emit().onInterrupted()
    })

    expect(screen.getByText(/cuffia scollegata/)).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Avvia il click' })).toBeOnTheScreen()
  })

  it('stops and says so when the engine fails while playing', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)
    await press('Avvia il click')

    await act(() => {
      metronome.emit().onError()
    })

    expect(screen.getByText(/Errore dell'audio/)).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Avvia il click' })).toBeOnTheScreen()
  })

  it('announces every failure to TalkBack, also the same one twice in a row', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility')
    await render(<ProvaMetronomoScreen metronome={createFakeMetronome(false)} onBack={jest.fn()} />)

    await press('Avvia il click')
    await press('Avvia il click')

    expect(announce).toHaveBeenCalledTimes(2)
    expect(announce).toHaveBeenLastCalledWith(expect.stringMatching(/Non riesco ad avviare/))
  })

  it('reports an audio start failure', async () => {
    await render(<ProvaMetronomoScreen metronome={createFakeMetronome(false)} onBack={jest.fn()} />)

    await press('Avvia il click')

    expect(screen.getByText(/Non riesco ad avviare/)).toBeOnTheScreen()
  })

  it('stops the click when the user presses Stop', async () => {
    const metronome = createFakeMetronome()
    await render(<ProvaMetronomoScreen metronome={metronome} onBack={jest.fn()} />)

    await press('Avvia il click')
    await press('Ferma il click')

    expect(metronome.stop).toHaveBeenCalled()
  })

  it('goes back to the settings', async () => {
    const onBack = jest.fn()
    await render(<ProvaMetronomoScreen metronome={createFakeMetronome()} onBack={onBack} />)

    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle impostazioni' }))

    expect(onBack).toHaveBeenCalled()
  })
})

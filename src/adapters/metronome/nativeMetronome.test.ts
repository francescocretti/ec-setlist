import type { BeatEvent } from '../../features/metronomo/metronomePort'
import type { ClickPattern } from '../../features/metronomo/metronomo.types'
import { createNativeMetronome } from './nativeMetronome'

type NativeBeat = { bar: number, pulseInBar: number, accent: 0 | 1 | 2, sequence: number }
type NativeEvent = NativeBeat | { sequence: number }

const mockHandlers = new Map<string, (event: NativeEvent) => void>()
const mockStart = jest.fn<boolean, unknown[]>(() => true)
const mockUpdate = jest.fn<boolean, unknown[]>(() => true)

jest.mock('../../../modules/metronome', () => ({
  __esModule: true,
  default: {
    start: (...args: unknown[]) => mockStart(...args),
    update: (...args: unknown[]) => mockUpdate(...args),
    stop: jest.fn(),
    getStats: jest.fn(),
    addListener: (name: string, handler: (event: NativeEvent) => void) => {
      mockHandlers.set(name, handler)
      return { remove: jest.fn() }
    },
  },
}))

const FOUR_FOUR: ClickPattern = { pulsesPerMinute: 120, accents: [2, 0, 0, 0] }
const THREE_FOUR: ClickPattern = { pulsesPerMinute: 120, accents: [2, 0, 0] }
const START_SEQUENCE_ARG = 3
const UPDATE_SEQUENCE_ARG = 2

const sequenceOf = (mock: jest.Mock<boolean, unknown[]>, call: number, argument: number): number =>
  Number(mock.mock.calls[call]?.[argument])

const beat = (pulseInBar: number, sequence: number) => {
  mockHandlers.get('onBeat')?.({ bar: 0, pulseInBar, accent: 0, sequence })
}

const ended = (sequence: number) => {
  mockHandlers.get('onEnded')?.({ sequence })
}

const setUp = () => {
  const port = createNativeMetronome()
  const beats: BeatEvent[] = []
  const onEnded = jest.fn()
  port.subscribe({
    onBeat: (event) => beats.push(event),
    onEnded,
    onInterrupted: jest.fn(),
    onError: jest.fn(),
  })
  return { port, beats, onEnded }
}

describe('createNativeMetronome', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('tags each beat with the pattern it plays, across an update', () => {
    const { port, beats } = setUp()

    port.start(FOUR_FOUR, 0)
    port.update(THREE_FOUR)
    beat(3, sequenceOf(mockStart, 0, START_SEQUENCE_ARG))
    beat(0, sequenceOf(mockUpdate, 0, UPDATE_SEQUENCE_ARG))

    expect(beats.map((event) => event.pattern)).toEqual([FOUR_FOUR, THREE_FOUR])
  })

  it('drops beats that arrive after stop', () => {
    const { port, beats } = setUp()

    port.start(FOUR_FOUR, 0)
    port.stop()
    beat(1, sequenceOf(mockStart, 0, START_SEQUENCE_ARG))

    expect(beats).toEqual([])
  })

  it('drops beats of a run replaced by a new start', () => {
    const { port, beats } = setUp()

    port.start(FOUR_FOUR, 2)
    port.start(FOUR_FOUR, 0)
    beat(1, sequenceOf(mockStart, 0, START_SEQUENCE_ARG))

    expect(beats).toEqual([])
  })

  it('passes on the end of the current count-in', () => {
    const { port, onEnded } = setUp()

    port.start(FOUR_FOUR, 2)
    ended(sequenceOf(mockStart, 0, START_SEQUENCE_ARG))

    expect(onEnded).toHaveBeenCalledTimes(1)
  })

  it('drops the end of a run replaced by a new start', () => {
    const { port, onEnded } = setUp()

    port.start(FOUR_FOUR, 2)
    port.start(FOUR_FOUR, 0)
    ended(sequenceOf(mockStart, 0, START_SEQUENCE_ARG))

    expect(onEnded).not.toHaveBeenCalled()
  })

  it('reports whether the engine accepted an update', () => {
    const { port } = setUp()
    mockUpdate.mockReturnValueOnce(false)

    expect(port.update(THREE_FOUR)).toBe(false)
  })
})

import type { MetronomeListener, MetronomePort } from '../metronomePort'

type FakeMetronome = {
  start: jest.Mock<boolean>
  update: jest.Mock<boolean>
  stop: jest.Mock
  getStats: jest.Mock<null>
  subscribe: MetronomePort['subscribe']
}

/** Tests only: a metronome port that records calls and never sounds. */
export const createFakeMetronome = (): {
  metronome: MetronomePort & FakeMetronome
  listener: () => MetronomeListener | null
} => {
  let listener: MetronomeListener | null = null
  const metronome: FakeMetronome = {
    start: jest.fn(() => true),
    update: jest.fn(() => true),
    stop: jest.fn(),
    getStats: jest.fn(() => null),
    subscribe: (next: MetronomeListener) => {
      listener = next
      return () => {
        listener = null
      }
    },
  }
  return { metronome: metronome as MetronomePort & FakeMetronome, listener: () => listener }
}

import { act, renderHook, waitFor } from '@testing-library/react-native'

import { createMemorySongRepository } from '../brani/test/memorySongRepository'
import type { SettingsRepository } from '../impostazioni/settingsRepository'
import { createMemorySettingsRepository } from '../impostazioni/test/memorySettingsRepository'
import { createMemorySetlistRepository } from '../scalette/test/memorySetlistRepository'
import type { LiveSession } from './live.types'
import { COVO_ITEMS, COVO_SONGS } from './test/liveFixtures'
import { createMemoryLiveSessionRepository } from './test/memoryLiveSessionRepository'
import { useLiveSession } from './useLiveSession'

const setUp = async (
  saved: LiveSession | null = null,
  setlistId = 1,
  settings: SettingsRepository = createMemorySettingsRepository(),
) => {
  const sources = {
    songs: createMemorySongRepository(COVO_SONGS),
    setlists: createMemorySetlistRepository([
      { name: 'Covo', date: null, venue: '', items: COVO_ITEMS },
      { name: 'Vuota', date: null, venue: '' },
    ]),
    sessions: createMemoryLiveSessionRepository(saved),
    settings,
  }
  const { result } = await renderHook(() => useLiveSession(sources, setlistId))
  await waitFor(() => {
    expect(result.current.state.status).not.toBe('loading')
  })
  return { result, sessions: sources.sessions }
}

const positionOf = (state: ReturnType<typeof useLiveSession>['state']) =>
  state.status === 'ready' ? state.position : null

const clickStartOf = (state: ReturnType<typeof useLiveSession>['state']) =>
  state.status === 'ready' ? state.clickStart : null

describe('useLiveSession', () => {
  it('reads when the click starts on the way in', async () => {
    const { result } = await setUp(null, 1, createMemorySettingsRepository({ clickStart: 'pulsante' }))

    expect(clickStartOf(result.current.state)).toBe('pulsante')
  })

  it('starts the click with the song when the preferences cannot be read', async () => {
    const broken: SettingsRepository = {
      get: () => Promise.reject(new Error('disk')),
      save: () => Promise.resolve(),
    }
    const { result } = await setUp(null, 1, broken)

    expect(positionOf(result.current.state)).toBe(0)
    expect(clickStartOf(result.current.state)).toBe('subito')
  })

  it('starts from the first item and saves it', async () => {
    const { result, sessions } = await setUp()

    expect(positionOf(result.current.state)).toBe(0)
    expect(sessions.current()).toEqual({ setlistId: 1, position: 0 })
  })

  it('resumes the saved item of the same setlist', async () => {
    const { result } = await setUp({ setlistId: 1, position: 3 })

    expect(positionOf(result.current.state)).toBe(3)
  })

  it('stays inside a setlist that got shorter', async () => {
    const { result } = await setUp({ setlistId: 1, position: 40 })

    expect(positionOf(result.current.state)).toBe(3)
  })

  it('starts from the first item when the saved Live was another setlist', async () => {
    const { result, sessions } = await setUp({ setlistId: 9, position: 3 })

    expect(positionOf(result.current.state)).toBe(0)
    expect(sessions.current()).toEqual({ setlistId: 1, position: 0 })
  })

  it('saves every move and forgets the Live at the end', async () => {
    const { result, sessions } = await setUp()

    await act(() => {
      result.current.goTo(2)
    })
    expect(sessions.current()).toEqual({ setlistId: 1, position: 2 })

    await act(() => result.current.end())
    expect(sessions.current()).toBeNull()
  })

  it.each([
    ['a setlist that does not exist', 7],
    ['a setlist without songs', 2],
  ])('has nothing to play for %s', async (_name, id) => {
    const { result } = await setUp(null, id)

    expect(result.current.state.status).toBe('missing')
  })

  it('keeps going when saving fails', async () => {
    const sessions = createMemoryLiveSessionRepository()
    sessions.save = () => Promise.reject(new Error('disk'))
    const sources = {
      songs: createMemorySongRepository(COVO_SONGS),
      setlists: createMemorySetlistRepository([{ name: 'Covo', date: null, venue: '', items: COVO_ITEMS }]),
      sessions,
      settings: createMemorySettingsRepository(),
    }
    const { result } = await renderHook(() => useLiveSession(sources, 1))
    await waitFor(() => {
      expect(positionOf(result.current.state)).toBe(0)
    })

    await act(() => {
      result.current.goTo(1)
    })

    expect(positionOf(result.current.state)).toBe(1)
  })
})

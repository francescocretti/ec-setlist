// The routes of src/app, tested here: a test file in src/app would be a route.
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library'

import AltroRoute from '../app/(modifica)/altro'
import ModificaLayout from '../app/(modifica)/_layout'
import BraniRoute from '../app/(modifica)/index'
import RootLayout from '../app/_layout'
import BranoRoute from '../app/brano/[id]'
import ProvaMetronomoRoute from '../app/prova-metronomo'
import { createMemorySongRepository } from '../features/brani/test/memorySongRepository'
import { EMPTY_SONG } from '../features/brani/song'
import { createFakeMetronome } from '../features/metronomo/test/fakeMetronome'
import { createMemorySetlistRepository } from '../features/scalette/test/memorySetlistRepository'
import type { Dependencies } from './dependencies'

let mockDependencies: Dependencies

jest.mock('./dependencies', () => ({
  DependenciesProvider: ({ children }: { children: unknown }) => children,
  useDependencies: () => mockDependencies,
}))
jest.mock('expo-constants', () => ({ expoConfig: { version: '9.9.9' } }))

const ROUTES = {
  '_layout': RootLayout,
  '(modifica)/_layout': ModificaLayout,
  '(modifica)/index': BraniRoute,
  '(modifica)/altro': AltroRoute,
  'brano/[id]': BranoRoute,
  'prova-metronomo': ProvaMetronomoRoute,
}

const start = async (initialUrl: string) => {
  mockDependencies = {
    metronome: createFakeMetronome().metronome,
    songs: createMemorySongRepository([{ ...EMPTY_SONG, title: 'Lampi', bpm: 140 }]),
    setlists: createMemorySetlistRepository(),
  }
  return renderRouter(ROUTES, { initialUrl })
}

describe('routes', () => {
  it('opens on the song list', async () => {
    const router = await start('/')

    expect(await screen.findByText('Lampi')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/')
  })

  it('adds a song from the list and comes back to it', async () => {
    const router = await start('/')

    await fireEvent.press(await screen.findByRole('button', { name: 'Nuovo brano' }))
    expect(router.getPathname()).toBe('/brano/nuovo')
    await fireEvent.changeText(screen.getByLabelText('Titolo'), 'Zorro')
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }))

    expect(await screen.findByText('Zorro')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/')
  })

  it('opens a song from the list', async () => {
    const router = await start('/')

    await fireEvent.press(await screen.findByRole('button', { name: /^Lampi/ }))

    expect(await screen.findByDisplayValue('Lampi')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/brano/1')
  })

  it.each(['/brano/abc', '/brano/0'])('finds no song at %s', async (url) => {
    await start(url)

    expect(await screen.findByText(/non c'è più/)).toBeOnTheScreen()
  })

  it('reaches the metronome test from Altro, with the app version', async () => {
    const router = await start('/altro')

    expect(screen.getByText('Setlist 9.9.9')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Prova del metronomo' }))

    expect(router.getPathname()).toBe('/prova-metronomo')
    expect(await screen.findByText('Prova del metronomo')).toBeOnTheScreen()
  })
})

// The routes of src/app, tested here: a test file in src/app would be a route.
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library'

import AltroRoute from '../app/(modifica)/altro'
import ModificaLayout from '../app/(modifica)/_layout'
import BraniRoute from '../app/(modifica)/brani'
import ScaletteRoute from '../app/(modifica)/index'
import RootLayout from '../app/_layout'
import BranoRoute from '../app/brano/[id]'
import ProvaMetronomoRoute from '../app/prova-metronomo'
import AggiungiBraniRoute from '../app/scaletta/[id]/aggiungi'
import DatiScalettaRoute from '../app/scaletta/[id]/dati'
import ScalettaRoute from '../app/scaletta/[id]/index'
import NuovaScalettaRoute from '../app/scaletta/nuova'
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
  '(modifica)/index': ScaletteRoute,
  '(modifica)/brani': BraniRoute,
  '(modifica)/altro': AltroRoute,
  'brano/[id]': BranoRoute,
  'prova-metronomo': ProvaMetronomoRoute,
  'scaletta/nuova': NuovaScalettaRoute,
  'scaletta/[id]/index': ScalettaRoute,
  'scaletta/[id]/dati': DatiScalettaRoute,
  'scaletta/[id]/aggiungi': AggiungiBraniRoute,
}

const start = async (initialUrl: string) => {
  mockDependencies = {
    metronome: createFakeMetronome().metronome,
    songs: createMemorySongRepository([{ ...EMPTY_SONG, title: 'Lampi', bpm: 140 }]),
    setlists: createMemorySetlistRepository([
      { name: 'Covo', date: null, venue: 'Bologna', items: [{ kind: 'song', songId: 1 }] },
    ]),
  }
  return renderRouter(ROUTES, { initialUrl })
}

describe('routes', () => {
  it('opens on the setlists', async () => {
    const router = await start('/')

    expect(await screen.findByText('Covo')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/')
  })

  it('creates a setlist and lands in it', async () => {
    const router = await start('/')

    await fireEvent.press(await screen.findByRole('button', { name: 'Nuova scaletta' }))
    expect(router.getPathname()).toBe('/scaletta/nuova')
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Estragon')
    await fireEvent.press(screen.getByRole('button', { name: 'Crea' }))

    expect(await screen.findByText('Estragon')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/scaletta/2')
  })

  it('cancels a new setlist', async () => {
    const router = await start('/')

    await fireEvent.press(await screen.findByRole('button', { name: 'Nuova scaletta' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Annulla' }))

    expect(router.getPathname()).toBe('/')
  })

  it('adds songs to a setlist, also a new one, and comes back to it', async () => {
    const router = await start('/')

    await fireEvent.press(await screen.findByRole('button', { name: /^Covo/ }))
    expect(router.getPathname()).toBe('/scaletta/1')
    await fireEvent.press(await screen.findByRole('button', { name: '+ Aggiungi brani' }))
    expect(router.getPathname()).toBe('/scaletta/1/aggiungi')
    await fireEvent.press(await screen.findByRole('button', { name: '+ Nuovo brano' }))
    await fireEvent.changeText(screen.getByLabelText('Titolo'), 'Zorro')
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Aggiungi (1)' }))

    expect(await screen.findByLabelText('2. Zorro, 120 · 4/4')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/scaletta/1')
  })

  it('goes back from a setlist to the list', async () => {
    const router = await start('/')

    await fireEvent.press(await screen.findByRole('button', { name: /^Covo/ }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Torna alle scalette' }))

    expect(router.getPathname()).toBe('/')
  })

  it('goes to the list from a setlist opened directly', async () => {
    const router = await start('/scaletta/1')

    await fireEvent.press(await screen.findByRole('button', { name: 'Torna alle scalette' }))

    expect(await screen.findByRole('button', { name: 'Nuova scaletta' })).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/')
  })

  it('edits the details of a setlist', async () => {
    const router = await start('/scaletta/1')

    await fireEvent.press(await screen.findByRole('button', { name: 'Modifica dati' }))
    expect(router.getPathname()).toBe('/scaletta/1/dati')
    await fireEvent.changeText(await screen.findByDisplayValue('Covo'), 'Covo Club')
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }))

    expect(await screen.findByText('Covo Club')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/scaletta/1')
  })

  it('opens the copy of a duplicated setlist', async () => {
    const router = await start('/scaletta/1')

    await fireEvent.press(await screen.findByRole('button', { name: 'Duplica' }))

    expect(await screen.findByText('Covo (copia)')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/scaletta/2')
  })

  it.each(['/scaletta/abc', '/scaletta/abc/aggiungi'])('finds no setlist at %s', async (url) => {
    await start(url)

    expect(await screen.findByText(/non c'è più/)).toBeOnTheScreen()
  })

  it('opens the song list from its tab', async () => {
    const router = await start('/brani')

    expect(await screen.findByText('Lampi')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/brani')
  })

  it('adds a song from the list and comes back to it', async () => {
    const router = await start('/brani')

    await fireEvent.press(await screen.findByRole('button', { name: 'Nuovo brano' }))
    expect(router.getPathname()).toBe('/brano/nuovo')
    await fireEvent.changeText(screen.getByLabelText('Titolo'), 'Zorro')
    await fireEvent.press(screen.getByRole('button', { name: 'Salva' }))

    expect(await screen.findByText('Zorro')).toBeOnTheScreen()
    expect(router.getPathname()).toBe('/brani')
  })

  it('opens a song from the list', async () => {
    const router = await start('/brani')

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

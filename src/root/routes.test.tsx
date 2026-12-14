// The routes of src/app, tested here: a test file in src/app would be a route.
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library'
import { Alert, BackHandler } from 'react-native'

import ModificaLayout from '../app/(modifica)/_layout'
import BraniRoute from '../app/(modifica)/brani'
import ScaletteRoute from '../app/(modifica)/index'
import RootLayout from '../app/_layout'
import BranoRoute from '../app/brano/[id]'
import RicevutoRoute from '../app/expo-sharing'
import ImportaRoute from '../app/importa'
import ImpostazioniRoute from '../app/impostazioni'
import ProvaMetronomoRoute from '../app/prova-metronomo'
import AggiungiBraniRoute from '../app/scaletta/[id]/aggiungi'
import DatiScalettaRoute from '../app/scaletta/[id]/dati'
import LiveSetlistLayout from '../app/live/[id]/_layout'
import LiveSongRoute from '../app/live/[id]/brano'
import LiveSetlistRoute from '../app/live/[id]/index'
import LiveLayout from '../app/live/_layout'
import LiveChooseRoute from '../app/live/index'
import ScalettaRoute from '../app/scaletta/[id]/index'
import NuovaScalettaRoute from '../app/scaletta/nuova'
import { createMemorySongRepository } from '../features/brani/test/memorySongRepository'
import { EMPTY_SONG } from '../features/brani/song'
import { createFakeFiles } from '../features/dati/test/fakeFiles'
import { createMemoryDataTransfer } from '../features/dati/test/memoryDataTransfer'
import { createMemorySettingsRepository } from '../features/impostazioni/test/memorySettingsRepository'
import { writeTransfer } from '../features/dati/transferFile'
import type { LiveSession } from '../features/live/live.types'
import { createMemoryLiveSessionRepository } from '../features/live/test/memoryLiveSessionRepository'
import { createFakeMetronome } from '../features/metronomo/test/fakeMetronome'
import { createMemorySetlistRepository } from '../features/scalette/test/memorySetlistRepository'
import type { Dependencies } from './dependencies'

let mockDependencies: Dependencies
let fakeFiles: ReturnType<typeof createFakeFiles>

jest.mock('./dependencies', () => ({
  DependenciesProvider: ({ children }: { children: unknown }) => children,
  useDependencies: () => mockDependencies,
}))
jest.mock('expo-constants', () => ({ expoConfig: { version: '9.9.9' } }))
jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }))

const ROUTES = {
  '_layout': RootLayout,
  '(modifica)/_layout': ModificaLayout,
  '(modifica)/index': ScaletteRoute,
  '(modifica)/brani': BraniRoute,
  'brano/[id]': BranoRoute,
  'prova-metronomo': ProvaMetronomoRoute,
  'impostazioni': ImpostazioniRoute,
  'importa': ImportaRoute,
  'expo-sharing': RicevutoRoute,
  'scaletta/nuova': NuovaScalettaRoute,
  'scaletta/[id]/index': ScalettaRoute,
  'scaletta/[id]/dati': DatiScalettaRoute,
  'scaletta/[id]/aggiungi': AggiungiBraniRoute,
  'live/_layout': LiveLayout,
  'live/index': LiveChooseRoute,
  'live/[id]/_layout': LiveSetlistLayout,
  'live/[id]/index': LiveSetlistRoute,
  'live/[id]/brano': LiveSongRoute,
}

const start = async (initialUrl: string, saved: LiveSession | null = null) => {
  const liveSessions = createMemoryLiveSessionRepository(saved)
  const songs = createMemorySongRepository([{ ...EMPTY_SONG, title: 'Lampi', bpm: 140 }])
  const setlists = createMemorySetlistRepository([
    { name: 'Covo', date: null, venue: 'Bologna', items: [{ kind: 'song', songId: 1 }] },
  ])
  mockDependencies = {
    metronome: createFakeMetronome().metronome,
    liveSessions,
    settings: createMemorySettingsRepository(),
    songs,
    setlists,
    data: createMemoryDataTransfer(songs, setlists, liveSessions),
    files: fakeFiles.files,
  }
  return renderRouter(ROUTES, { initialUrl })
}

describe('routes', () => {
  beforeEach(() => {
    fakeFiles = createFakeFiles()
  })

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

  it.each(['/', '/brani'])('reaches the settings from the gear of %s and comes back', async (url) => {
    const router = await start(url)

    await fireEvent.press(await screen.findByRole('button', { name: 'Impostazioni' }))
    expect(router.getPathname()).toBe('/impostazioni')
    expect(screen.getByText('EC Setlist 9.9.9')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Torna indietro' }))

    expect(router.getPathname()).toBe(url)
  })

  it('reaches the metronome test from the settings, and goes back to them', async () => {
    const router = await start('/impostazioni')

    await fireEvent.press(screen.getByRole('button', { name: 'Prova del metronomo' }))
    expect(router.getPathname()).toBe('/prova-metronomo')
    expect(await screen.findByText('Prova del metronomo')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle impostazioni' }))

    expect(router.getPathname()).toBe('/impostazioni')
  })

  it('exports everything from the settings', async () => {
    await start('/impostazioni')

    await fireEvent.press(screen.getByRole('button', { name: 'Esporta tutto' }))

    expect(fakeFiles.shared[0]?.fileName).toMatch(/^archivio-.+\.ecset$/)
    expect(fakeFiles.shared[0]?.text).toContain('"appVersion": "9.9.9"')
  })

  it('shares a setlist from its screen', async () => {
    await start('/scaletta/1')

    await fireEvent.press(await screen.findByRole('button', { name: 'Condividi' }))

    expect(fakeFiles.shared[0]?.fileName).toMatch(/^covo-.+\.ecset$/)
  })

  it('imports a file from the settings and lands on the setlists', async () => {
    const router = await start('/impostazioni')
    fakeFiles.willPick(writeTransfer({
      songs: [{ ...EMPTY_SONG, title: 'Nuova' }],
      setlists: [{ name: 'Torino', date: null, venue: '', items: [{ kind: 'song', song: 0 }] }],
    }, { exportedAt: new Date(0), appVersion: '9.9.9' }))

    await fireEvent.press(screen.getByRole('button', { name: 'Importa da file' }))
    expect(router.getPathname()).toBe('/importa')
    await fireEvent.press(screen.getByRole('button', { name: 'Scegli il file' }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Importa' }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Fine' }))

    expect(router.getPathname()).toBe('/')
    expect(await screen.findByText('Torino')).toBeOnTheScreen()
  })

  it('imports a file shared from another app, then opens the setlists', async () => {
    fakeFiles.willReceive(writeTransfer({
      songs: [],
      setlists: [{ name: 'Torino', date: null, venue: '', items: [] }],
    }, { exportedAt: new Date(0), appVersion: '9.9.9' }))
    const router = await start('/expo-sharing')

    expect(await screen.findByText('Scalette nuove (1)')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Importa' }))
    await fireEvent.press(await screen.findByRole('button', { name: 'Fine' }))

    expect(router.getPathname()).toBe('/')
    expect(await screen.findByText('Torino')).toBeOnTheScreen()
    expect(fakeFiles.cleared()).toBe(1)
  })

  it('leaves a shared file without importing it', async () => {
    fakeFiles.willReceive('{"format":"altro"}')
    const router = await start('/expo-sharing')

    expect(await screen.findByText('Non è un file di EC Setlist.')).toBeOnTheScreen()
    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle scalette' }))

    expect(router.getPathname()).toBe('/')
  })

  it('goes back from the import to the settings', async () => {
    const router = await start('/impostazioni')

    await fireEvent.press(screen.getByRole('button', { name: 'Importa da file' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Torna alle impostazioni' }))

    expect(router.getPathname()).toBe('/impostazioni')
  })

  it('has two tabs only, Scalette and Brani', async () => {
    await start('/')

    expect(await screen.findByRole('button', { name: /Brani/ })).toBeOnTheScreen()
    expect(screen.queryByText('Altro')).toBeNull()
  })

  it('goes back from a song created in the picker to the picker', async () => {
    const router = await start('/scaletta/1/aggiungi')

    await fireEvent.press(await screen.findByRole('button', { name: '+ Nuovo brano' }))
    expect(router.getPathname()).toBe('/brano/nuovo')
    await fireEvent.press(screen.getByRole('button', { name: 'Torna alla scaletta' }))

    expect(router.getPathname()).toBe('/scaletta/1/aggiungi')
  })

  describe('Live', () => {
    const sessions = () => mockDependencies.liveSessions as ReturnType<
      typeof createMemoryLiveSessionRepository
    >

    let onBack: (() => boolean | null | undefined) | undefined

    const pressBack = async () => {
      await act(() => {
        onBack?.()
      })
    }

    beforeEach(() => {
      onBack = undefined
      jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
        onBack = () => handler({} as never)
        return { remove: jest.fn() }
      })
    })

    it('starts from a setlist, on the setlist view', async () => {
      const router = await start('/scaletta/1')

      await fireEvent.press(await screen.findByRole('button', { name: 'Avvia live' }))

      expect(router.getPathname()).toBe('/live/1')
      expect(await screen.findByRole('button', { name: '1. Lampi, 140 BPM · 4/4' })).toBeSelected()
      expect(sessions().current()).toEqual({ setlistId: 1, position: 0 })
    })

    it('chooses a setlist from the Live button of Modifica', async () => {
      const router = await start('/')

      await fireEvent.press(await screen.findByRole('button', { name: 'Vai al live' }))
      expect(router.getPathname()).toBe('/live')
      await fireEvent.press(await screen.findByRole('button', { name: /^Covo/ }))

      expect(router.getPathname()).toBe('/live/1')
      expect(await screen.findByRole('header', { name: 'Covo' })).toBeOnTheScreen()
    })

    it('goes back from the choice to Modifica', async () => {
      const router = await start('/')

      await fireEvent.press(await screen.findByRole('button', { name: 'Vai al live' }))
      await fireEvent.press(await screen.findByRole('button', { name: 'Torna a Modifica' }))

      expect(router.getPathname()).toBe('/')
    })

    it('opens a song and comes back to the setlist', async () => {
      const router = await start('/live/1')

      await fireEvent.press(await screen.findByRole('button', { name: /^1\. Lampi/ }))
      expect(router.getPathname()).toBe('/live/1/brano')
      expect(await screen.findByRole('header', { name: 'Lampi' })).toBeOnTheScreen()
      await fireEvent.press(screen.getByRole('button', { name: 'Torna alla scaletta' }))

      expect(router.getPathname()).toBe('/live/1')
    })

    it('leaves the Live by holding "Esci", and forgets it', async () => {
      const router = await start('/live/1')

      await fireEvent(await screen.findByRole('button', { name: 'Esci dal live' }), 'longPress')

      expect(await screen.findByRole('button', { name: 'Vai al live' })).toBeOnTheScreen()
      expect(router.getPathname()).toBe('/')
      expect(sessions().current()).toBeNull()
    })

    it('asks before leaving with Android Back', async () => {
      const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
        buttons?.find((button) => button.style === 'destructive')?.onPress?.()
      })
      const router = await start('/live/1')
      await screen.findByRole('header', { name: 'Covo' })

      await pressBack()

      expect(alert).toHaveBeenCalledWith('Uscire dal live?', expect.any(String), expect.anything())
      expect(await screen.findByRole('button', { name: 'Vai al live' })).toBeOnTheScreen()
      expect(router.getPathname()).toBe('/')
    })

    it('says when the setlist has nothing to play', async () => {
      await start('/live/9')

      expect(await screen.findByText(/non c'è più o non ha brani/)).toBeOnTheScreen()
      await fireEvent.press(screen.getByRole('button', { name: 'Torna a Modifica' }))
      expect(await screen.findByRole('button', { name: 'Vai al live' })).toBeOnTheScreen()
    })

    it('offers to resume a Live left open', async () => {
      const alert = jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
        buttons?.find((button) => button.text === 'Riprendi')?.onPress?.()
      })
      const router = await start('/', { setlistId: 1, position: 0 })

      expect(await screen.findByRole('header', { name: 'Covo' })).toBeOnTheScreen()
      expect(alert).toHaveBeenCalledWith(
        'Riprendere il live di Covo?',
        'Si riparte dal brano 1, Lampi.',
        expect.anything(),
        { cancelable: false },
      )
      expect(router.getPathname()).toBe('/live/1')
    })

    it('forgets the Live when not resumed', async () => {
      jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
        buttons?.find((button) => button.text === 'No')?.onPress?.()
      })
      await start('/', { setlistId: 1, position: 0 })

      await screen.findByText('Covo')
      expect(sessions().current()).toBeNull()
    })

    it('forgets a Live whose setlist is gone, without asking', async () => {
      const alert = jest.spyOn(Alert, 'alert')
      await start('/', { setlistId: 9, position: 0 })

      await screen.findByText('Covo')
      expect(alert).not.toHaveBeenCalled()
      expect(sessions().current()).toBeNull()
    })
  })
})

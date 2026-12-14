import { render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'

import { openAppDatabase } from '../adapters/db/openDatabase'
import { createTestDatabase } from '../adapters/db/test/testDatabase'
import { DependenciesProvider, useDependencies } from './dependencies'

jest.mock('../adapters/db/openDatabase', () => ({ openAppDatabase: jest.fn() }))
jest.mock('../adapters/metronome/nativeMetronome', () => ({
  createNativeMetronome: () => ({ name: 'metronome' }),
}))
jest.mock('../adapters/db/sqliteSongRepository', () => ({
  createSqliteSongRepository: () => ({ name: 'songs' }),
}))
jest.mock('../adapters/db/sqliteSetlistRepository', () => ({
  createSqliteSetlistRepository: () => ({ name: 'setlists' }),
}))
jest.mock('../adapters/db/sqliteDataTransfer', () => ({
  createSqliteDataTransfer: () => ({ name: 'data' }),
}))
jest.mock('../adapters/files/expoFiles', () => ({
  createExpoFiles: () => ({ name: 'files' }),
}))
jest.mock('../adapters/db/sqliteLiveSessionRepository', () => ({
  createSqliteLiveSessionRepository: () => ({ name: 'liveSessions' }),
}))
jest.mock('../adapters/db/sqliteSettingsRepository', () => ({
  createSqliteSettingsRepository: () => ({ name: 'settings' }),
}))

const open = jest.mocked(openAppDatabase)

const Probe = () => {
  const dependencies = useDependencies()
  return <Text>{JSON.stringify(dependencies)}</Text>
}

describe('DependenciesProvider', () => {
  it('opens the archive, then renders the app with its dependencies', async () => {
    open.mockResolvedValue(createTestDatabase())

    await render(<DependenciesProvider><Probe /></DependenciesProvider>)

    expect(await screen.findByText(
      JSON.stringify({
        metronome: { name: 'metronome' },
        songs: { name: 'songs' },
        setlists: { name: 'setlists' },
        liveSessions: { name: 'liveSessions' },
        settings: { name: 'settings' },
        data: { name: 'data' },
        files: { name: 'files' },
      }),
    )).toBeOnTheScreen()
  })

  it('waits for the archive before rendering the app', async () => {
    open.mockReturnValue(new Promise(() => undefined))

    await render(<DependenciesProvider><Probe /></DependenciesProvider>)

    expect(screen.getByText('Apro l\'archivio…')).toBeOnTheScreen()
    expect(screen.queryByText(/metronome/)).toBeNull()
  })

  it('says so when the archive cannot be opened', async () => {
    open.mockRejectedValue(new Error('disk full'))

    await render(<DependenciesProvider><Probe /></DependenciesProvider>)

    expect(await screen.findByText(/Non riesco ad aprire l'archivio/)).toBeOnTheScreen()
  })

  it('refuses to be used outside the provider', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)

    await expect(render(<Probe />)).rejects.toThrow('outside DependenciesProvider')
  })
})

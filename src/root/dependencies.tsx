import {
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { openAppDatabase } from '../adapters/db/openDatabase'
import { createSqliteDataTransfer } from '../adapters/db/sqliteDataTransfer'
import { createSqliteLiveSessionRepository } from '../adapters/db/sqliteLiveSessionRepository'
import { createSqliteSetlistRepository } from '../adapters/db/sqliteSetlistRepository'
import { createSqliteSettingsRepository } from '../adapters/db/sqliteSettingsRepository'
import { createSqliteSongRepository } from '../adapters/db/sqliteSongRepository'
import { createExpoFiles } from '../adapters/files/expoFiles'
import { createNativeMetronome } from '../adapters/metronome/nativeMetronome'
import type { SongRepository } from '../features/brani/songRepository'
import type { DataTransferRepository } from '../features/dati/dataTransferRepository'
import type { FilePort } from '../features/dati/filePort'
import type { SettingsRepository } from '../features/impostazioni/settingsRepository'
import type { LiveSessionRepository } from '../features/live/liveSessionRepository'
import type { MetronomePort } from '../features/metronomo/metronomePort'
import type { SetlistRepository } from '../features/scalette/setlistRepository'
import { COLORS, FONT_SIZE_BODY, SPACING_LG } from '../theme/theme.constants'

/** Composition root: the adapters the features run on. */
export type Dependencies = {
  metronome: MetronomePort
  songs: SongRepository
  setlists: SetlistRepository
  liveSessions: LiveSessionRepository
  settings: SettingsRepository
  data: DataTransferRepository
  files: FilePort
}

const DependenciesContext = createContext<Dependencies | null>(null)

type DatabaseState
  = | { status: 'opening' }
    | ({ status: 'ready' } & Omit<Dependencies, 'metronome' | 'files'>)
    | { status: 'failed' }

/** Opens the database once, then renders the app with its dependencies. */
export const DependenciesProvider = ({ children }: { children: ReactNode }): ReactElement => {
  const metronome = useMemo(() => createNativeMetronome(), [])
  const files = useMemo(() => createExpoFiles(), [])
  const [database, setDatabase] = useState<DatabaseState>({ status: 'opening' })

  useEffect(() => {
    openAppDatabase().then(
      (db) => {
        setDatabase({
          status: 'ready',
          songs: createSqliteSongRepository(db),
          setlists: createSqliteSetlistRepository(db),
          liveSessions: createSqliteLiveSessionRepository(db),
          settings: createSqliteSettingsRepository(db),
          data: createSqliteDataTransfer(db),
        })
      },
      () => {
        setDatabase({ status: 'failed' })
      },
    )
  }, [])

  const dependencies = useMemo(
    () => (database.status === 'ready'
      ? {
          metronome,
          songs: database.songs,
          setlists: database.setlists,
          liveSessions: database.liveSessions,
          settings: database.settings,
          data: database.data,
          files,
        }
      : null),
    [database, metronome, files],
  )

  if (dependencies === null) {
    return (
      <View style={styles.screen}>
        <Text style={styles.text}>
          {database.status === 'failed'
            ? 'Non riesco ad aprire l\'archivio sul telefono.'
            : 'Apro l\'archivio…'}
        </Text>
      </View>
    )
  }
  return <DependenciesContext value={dependencies}>{children}</DependenciesContext>
}

export const useDependencies = (): Dependencies => {
  const dependencies = use(DependenciesContext)
  if (dependencies === null) {
    throw new Error('useDependencies outside DependenciesProvider')
  }
  return dependencies
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING_LG,
    backgroundColor: COLORS.background,
  },
  text: { color: COLORS.muted, fontSize: FONT_SIZE_BODY, textAlign: 'center' },
})
